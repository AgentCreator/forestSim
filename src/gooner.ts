type Pos = { x: number; y: number };

export function boundToCanvas(pos: Pos, canvas: HTMLCanvasElement): Pos {
    const padding = 10;
    return {
        x: Math.min(Math.max(pos.x, padding), canvas.width - padding),
        y: Math.min(Math.max(pos.y, padding), canvas.height - padding),
    };
}

export class Algorithms {
    static getAlgorithm(
        name: "standard" | "none" | "loyalStandard",
    ): { name: string; algorithm: Algorithm } {
        return { name, algorithm: Algorithms[name] as Algorithm };
    }

    static *none({ pos }: {
        ctx: CanvasRenderingContext2D;
        size: number;
        pos: Pos;
    }): Generator<Pos> {
        let from = pos;
        for (;;) yield from;
    }

    static *standard(
        { ctx, size, pos }: {
            ctx: CanvasRenderingContext2D;
            size: number;
            pos: Pos;
        },
    ): Generator<Pos> {
        let from = pos;
        yield from;
        for (;;) {
            const dist = size * 2,
                deg = Math.random() * 2 * Math.PI,
                deltaX = Math.cos(deg) * dist,
                deltaY = Math.sin(deg) * dist;
            const pos: Pos = {
                x: from.x + deltaX,
                y: from.y + deltaY,
            };
            from = boundToCanvas(pos, ctx.canvas);
            yield from;
        }
    }

    static *loyalStandard({ ctx, size, pos }: {
        ctx: CanvasRenderingContext2D;
        size: number;
        pos: Pos;
    }): Generator<Pos> {
        let from = pos;
        yield from;

        for (;;) {
            const wannaGo = randomPosition(ctx.canvas);
            const angle = Math.atan2(wannaGo.y - from.y, wannaGo.x - from.x);
            const startDist = Math.hypot(
                wannaGo.x - from.x,
                wannaGo.y - from.y,
            );
            const deltaX = Math.cos(angle) * size * 2;
            const deltaY = Math.sin(angle) * size * 2;
            for (let dist = 0; startDist > dist; dist += size * 2) {
                const pos: Pos = {
                    x: from.x + deltaX,
                    y: from.y + deltaY,
                };
                yield from = pos;
            }
        }
    }
}

type Algorithm = (
    params: { ctx: CanvasRenderingContext2D; size: number; pos: Pos },
) => Generator<Pos>;

export function randomPosition(canvas: HTMLCanvasElement): Pos {
    return boundToCanvas({
        x: Math.floor(Math.random() * canvas.width),
        y: Math.floor(Math.random() * canvas.height),
    }, canvas);
}

export default class DiddyBlud {
    position: Pos;
    ctx: CanvasRenderingContext2D;
    color: string;
    size: number = 15;
    algorithm: Generator<Pos>;

    constructor(
        canvas: HTMLCanvasElement,
        color: string,
        algorithm: Algorithm,
    ) {
        this.color = color;
        this.ctx = canvas.getContext("2d")!;
        this.position = randomPosition(canvas);
        this.algorithm = algorithm({
            ctx: this.ctx,
            size: this.size,
            pos: this.position,
        });
    }

    followAlgorithm() {
        this.position = this.algorithm.next().value;
    }
    resetAlgorithm(algo: Algorithm) {
        this.algorithm = algo({
            ctx: this.ctx,
            size: this.size,
            pos: this.position,
        });
    }

    draw(color?: string) {
        this.ctx.beginPath();
        this.ctx.fillStyle = color ?? this.color;
        this.ctx.arc(
            this.position.x,
            this.position.y,
            this.size,
            0,
            2 * Math.PI,
        );
        this.ctx.strokeStyle = "black";
        this.ctx.lineWidth = this.size / 3;
        this.ctx.stroke();
        this.ctx.fill();
        this.ctx.closePath();
    }
}
