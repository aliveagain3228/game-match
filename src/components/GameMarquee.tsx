import Image from "next/image"
import { cacheLife } from "next/cache"

interface ShowcaseGame {
    id: number
    name: string
    image: string
    genres: string
}

interface RawgListItem {
    id: number
    name: string
    background_image: string | null
    genres?: { name: string }[]
}

interface RawgListResponse {
    results?: RawgListItem[]
}

const ROW_DURATIONS = [90, 120, 100]
const GAMES_COUNT = 42

async function getShowcaseGames(): Promise<ShowcaseGame[]> {
    "use cache"
    cacheLife("hours")

    const apiKey = process.env.RAWG_API_KEY

    if (!apiKey) return []

    try {
        const params = new URLSearchParams({
            key: apiKey,
            page_size: String(GAMES_COUNT),
            ordering: "-added",
        })
        const response = await fetch(`https://api.rawg.io/api/games?${params}`)

        if (!response.ok) return []

        const data = (await response.json()) as RawgListResponse

        return (data.results ?? [])
            .filter((game): game is RawgListItem & { background_image: string } => Boolean(game.background_image))
            .map((game) => ({
                id: game.id,
                name: game.name,
                image: game.background_image,
                genres: (game.genres ?? []).slice(0, 3).map((genre) => genre.name).join(" · "),
            }))
    } catch {
        return []
    }
}

function MarqueeCard({ game }: { game: ShowcaseGame }) {
    return (
        <div className="flex w-80 shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-sky-950/70 p-4">
            <Image
                src={game.image}
                alt=""
                width={48}
                height={48}
                sizes="48px"
                className="h-12 w-12 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0">
                <p className="truncate text-lg font-bold text-white">{game.name}</p>
                <p className="truncate text-sm text-sky-300/80">{game.genres || "Game"}</p>
            </div>
        </div>
    )
}

export default async function GameMarquee() {
    const games = await getShowcaseGames()

    if (games.length < 6) return null

    const rows = ROW_DURATIONS.map((duration, rowIndex) => ({
        duration,
        reverse: rowIndex % 2 === 1,
        games: games.filter((_, gameIndex) => gameIndex % ROW_DURATIONS.length === rowIndex),
    }))

    return (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
            <div className="absolute inset-0 flex flex-col justify-center gap-6 opacity-60">
                {rows.map((row, rowIndex) => (
                    <div key={rowIndex} className="flex w-max">
                        <div
                            className={`flex shrink-0 gap-6 pr-6 motion-reduce:animate-none ${
                                row.reverse ? "animate-marquee-right" : "animate-marquee-left"
                            }`}
                            style={{ animationDuration: `${row.duration}s` }}
                        >
                            {[...row.games, ...row.games].map((game, gameIndex) => (
                                <MarqueeCard key={`${game.id}-${gameIndex}`} game={game} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            <div className="absolute inset-0 bg-linear-to-b from-sky-950/70 via-sky-950/30 to-sky-950/70" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,47,73,0.75)_0%,transparent_60%)]" />
        </div>
    )
}