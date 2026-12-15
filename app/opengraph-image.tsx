import { ImageResponse } from 'next/og'

export const alt = 'Lauunchroom'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          background: '#F8F6F1',
          padding: '72px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: '#B93D22',
              color: '#fff',
              fontSize: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            L
          </div>
          <div style={{ fontSize: 64, color: '#191919', letterSpacing: -1 }}>Lauunchroom</div>
        </div>
        <div style={{ marginTop: 28, fontSize: 36, color: '#625D57', maxWidth: 820 }}>
          Your business. Your brand. Your website.
        </div>
      </div>
    ),
    { ...size },
  )
}
