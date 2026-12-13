import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../services/api.js';
import { createSocket } from '../services/socket.js';

// Adds or replaces by ID, so the same note can never appear twice.
function applyChange(list, change) {
  if (change.type === 'remove') return list.filter((n) => n.id !== change.id);
  const { note } = change;
  const old = list.find((n) => n.id === note.id);
  if (!old) return [...list, note];
  if (note.version < old.version) return list; // ignore an out-of-date copy
  return list.map((n) => (n.id === note.id ? note : n));
}

export function useNotes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [live, setLive] = useState(false);
  const deleted = useRef(new Set());
  const duringLoad = useRef(null); // changes that arrive while the list is loading
  const latestLoad = useRef(0);

  const change = useCallback((next) => {
    if (next.type === 'remove') deleted.current.add(next.id);
    else if (deleted.current.has(next.note.id)) return;
    duringLoad.current?.push(next);
    setNotes((list) => applyChange(list, next));
  }, []);

  const load = useCallback(async () => {
    const run = ++latestLoad.current;
    duringLoad.current ??= [];
    try {
      const data = await api.list();
      if (run !== latestLoad.current) return;
      const missed = duringLoad.current;
      duringLoad.current = null;
      setNotes(missed.reduce(applyChange, data));
      setError('');
    } catch (err) {
      if (run !== latestLoad.current) return;
      duringLoad.current = null;
      setError(err.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const socket = createSocket();
    const onConnect = () => {
      setLive(true);
      load(); // catch up on anything missed while disconnected
    };
    const onDown = () => setLive(false);
    const onSaved = (note) => change({ type: 'upsert', note });
    const onDeleted = ({ id }) => change({ type: 'remove', id });
    const handlers = {
      connect: onConnect,
      disconnect: onDown,
      connect_error: onDown,
      'note:created': onSaved,
      'note:updated': onSaved,
      'note:deleted': onDeleted,
    };
    Object.entries(handlers).forEach(([event, fn]) => socket.on(event, fn));

    return () => {
      Object.entries(handlers).forEach(([event, fn]) => socket.off(event, fn));
      socket.disconnect();
    };
  }, [load, change]);

  const createNote = async (data) => {
    const note = await api.create(data);
    change({ type: 'upsert', note });
    return note;
  };

  const updateNote = async (id, changes) => {
    try {
      const note = await api.update(id, changes);
      change({ type: 'upsert', note });
      return note;
    } catch (err) {
      if (err.status === 404) change({ type: 'remove', id });
      throw err;
    }
  };

  const deleteNote = async (id) => {
    try {
      await api.remove(id);
    } catch (err) {
      if (err.status !== 404) throw err; // 404 means it is already gone
    }
    change({ type: 'remove', id });
  };

  return { notes, loading, error, live, reload: load, createNote, updateNote, deleteNote };
}
