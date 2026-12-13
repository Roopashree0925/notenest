import { COLOURS } from '../services/noteUtils.js';

export default function ColourPicker({ value, onChange }) {
  return (
    <div className="swatches" role="radiogroup" aria-label="Note colour">
      {COLOURS.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value === c}
          aria-label={c}
          title={c}
          className={`swatch c-${c}`}
          onClick={() => onChange(c)}
        />
      ))}
    </div>
  );
}
