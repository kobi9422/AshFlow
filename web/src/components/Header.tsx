type Props = { projectName: string, right?: React.ReactNode }
export default function Header({ projectName, right }: Props) {
  return (
    <header className="flex items-center justify-between">
      <h1 className="text-2xl font-bold">{projectName} <span className="opacity-60">Fee → Buyback → Burn</span></h1>
      <div>{right}</div>
    </header>
  )
}