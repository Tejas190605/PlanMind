import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export function LandingIntelChart({
  data,
}: {
  data: { name: string; area: number; daylight: number }[]
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
        <XAxis dataKey="name" tick={{ fill: '#555c58', fontSize: 12 }} />
        <YAxis tick={{ fill: '#555c58', fontSize: 12 }} />
        <Tooltip
          contentStyle={{
            background: '#171d1a',
            color: '#f4f0e8',
            border: 'none',
            borderRadius: '8px',
            fontSize: '12px',
          }}
        />
        <Bar dataKey="area" name="Area (m²)" fill="#30473d" radius={[6, 6, 0, 0]} />
        <Bar dataKey="daylight" name="Daylight Score" fill="#b76e52" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
