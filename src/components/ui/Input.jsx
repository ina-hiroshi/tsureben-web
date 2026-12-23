import { FIELD_CONTROL, FIELD_CONTROL_SHELL, FIELD_CONTROL_TIME_INNER } from './fieldStyles';

export default function Input({ label, labelClassName = 'text-tsure-primary', className = '', id, type, ...props }) {
  const inputId = id || label;
  const isTime = type === 'time' || type === 'datetime-local';

  return (
    <label className="block min-w-0 space-y-1">
      {label && (
        <span className={`text-sm font-medium ${labelClassName}`}>{label}</span>
      )}
      {isTime ? (
        <span className={`${FIELD_CONTROL_SHELL} ${className}`.trim()}>
          <input
            id={inputId}
            type={type}
            className={FIELD_CONTROL_TIME_INNER}
            {...props}
          />
        </span>
      ) : (
        <input
          id={inputId}
          type={type}
          className={`${FIELD_CONTROL} ${className}`.trim()}
          {...props}
        />
      )}
    </label>
  );
}
