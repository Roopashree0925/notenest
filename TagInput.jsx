import { X } from 'lucide-react';

export const addTag = (tags, text) => {
  const tag = text.trim().toLowerCase().slice(0, 30);
  return tag && !tags.includes(tag) && tags.length < 10 ? [...tags, tag] : tags;
};

export default function TagInput({ tags, text, onTags, onText }) {
  const commit = (value) => {
    onTags(value.split(',').reduce(addTag, tags));
    onText('');
  };

  return (
    <div className="tag-input">
      {tags.map((t) => (
        <span key={t} className="tag">
          #{t}
          <button type="button" aria-label={`Remove tag ${t}`} onClick={() => onTags(tags.filter((x) => x !== t))}>
            <X size={12} />
          </button>
        </span>
      ))}
      <input
        id="note-tags"
        value={text}
        maxLength={30}
        placeholder={tags.length ? 'Add another' : 'Type a tag, then press Enter'}
        onChange={(e) => (e.target.value.includes(',') ? commit(e.target.value) : onText(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit(text);
          } else if (e.key === 'Backspace' && !text) {
            onTags(tags.slice(0, -1));
          }
        }}
        onBlur={() => text && commit(text)}
      />
    </div>
  );
}
