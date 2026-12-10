"use client"

export default function errorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert">
      <p>{error.message}</p>
      <button type="button" onClick={reset}>
        Intentar de nuevo
      </button>
    </div>
  )
}