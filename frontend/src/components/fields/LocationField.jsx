import { useState } from 'react';

// Captures browser geolocation for the "location" field type.
// Uses only navigator.geolocation — no external maps API.
const LocationField = ({ value, onChange, error }) => {
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMessage, setErrorMessage] = useState('');

  const capture = () => {
    if (!('geolocation' in navigator)) {
      setStatus('error');
      setErrorMessage('Geolocation is not supported by this browser.');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        onChange({
          latitude,
          longitude,
          accuracy,
          timestamp: new Date(position.timestamp).toISOString(),
        });
        setStatus('success');
      },
      (geoError) => {
        setStatus('error');
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setErrorMessage('Location permission was denied. Enable it in your browser settings to continue.');
        } else if (geoError.code === geoError.POSITION_UNAVAILABLE) {
          setErrorMessage('Your location is currently unavailable. Please try again.');
        } else if (geoError.code === geoError.TIMEOUT) {
          setErrorMessage('Location request timed out. Please try again.');
        } else {
          setErrorMessage('Could not capture your location. Please try again.');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  return (
    <div className="flex flex-col gap-3">
      {!value && (
        <button
          type="button"
          onClick={capture}
          disabled={status === 'loading'}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-signal-400 bg-signal-50 px-4 py-2 text-sm font-medium text-signal-700 transition-colors hover:bg-signal-100 disabled:opacity-60 dark:bg-signal-800 dark:text-signal-100"
        >
          {status === 'loading' ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
              </svg>
              Capturing…
            </>
          ) : (
            <>📍 Capture Current Location</>
          )}
        </button>
      )}

      {value && (
        <div className="rounded-lg border border-signal-200 bg-signal-50 p-4 dark:border-signal-700 dark:bg-signal-800/40">
          <dl className="grid grid-cols-1 gap-2 font-mono text-sm text-ink-700 sm:grid-cols-3 dark:text-ink-50">
            <div>
              <dt className="text-xs uppercase tracking-wide text-ink-400">Latitude</dt>
              <dd>{value.latitude.toFixed(6)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-ink-400">Longitude</dt>
              <dd>{value.longitude.toFixed(6)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-ink-400">Accuracy</dt>
              <dd>±{Math.round(value.accuracy)} m</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={capture}
            disabled={status === 'loading'}
            className="mt-3 text-sm font-medium text-signal-600 underline-offset-2 hover:underline dark:text-signal-200"
          >
            {status === 'loading' ? 'Capturing…' : 'Capture Again'}
          </button>
        </div>
      )}

      {status === 'error' && (
        <p className="text-xs font-medium text-coral-500" role="alert">
          {errorMessage}
        </p>
      )}
      {error && <p className="text-xs font-medium text-coral-500">{error}</p>}
    </div>
  );
};

export default LocationField;
