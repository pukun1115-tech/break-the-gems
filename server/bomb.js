//@ts-check

import {
    GRAVITY,
    PLAYER_EYE_Y
} from "./config.js";
import { check_bomb_chunk_collision } from "./collision.js";

/** @import { Vec3 } from "./types.js" */
/** @import { Chunk } from "./chunk.js" */

let bomb_id = 0;

export class Bomb {
    /**
     * @param {Vec3} pos
     * @param {number} frame
     * @param {number} fuse_time
     */
    constructor(pos, frame, fuse_time) {
        this.id = bomb_id;
        bomb_id++;

        pos = structuredClone(pos);
        this.pos = pos;
        this.velocity = {
            x: ((Math.random() * 2) - 1) * 0.5,
            y: 4,
            z: ((Math.random() * 2) - 1) * 0.5
        };
        this.placed_frame = frame;
        this.fuse_time = fuse_time;
        this.is_exploding = false;
    }

    /**
     * @param {number} frame
     * @param {number} delta_time
     * @param {Map<string, Chunk>} chunks
     */
    update(frame, delta_time, chunks) {
        if (frame >= this.placed_frame + this.fuse_time) {
            this.is_exploding = true;
        } else {
            let remaining_x = this.velocity.x * delta_time;
            let remaining_y = this.velocity.y * delta_time;
            let remaining_z = this.velocity.z * delta_time;
            const sx = Math.sign(remaining_x);
            const sy = Math.sign(remaining_y);
            const sz = Math.sign(remaining_z);
            while (sx * remaining_x > 0) {
                const step = sx * Math.min(Math.abs(remaining_x), 0.1);
                remaining_x -= step;

                const collision_x = check_bomb_chunk_collision(
                    chunks,
                    {
                        x: this.pos.x + step,
                        y: this.pos.y,
                        z: this.pos.z
                    },
                );

                if (collision_x === null) {
                    this.pos.x += step;
                } else {
                    if (sx > 0) {
                        this.pos.x = collision_x.min_x - 1;
                    } else if (sx < 0) {
                        this.pos.x = collision_x.max_x;
                    }
                    this.velocity.x = 0;
                    break;
                }
            }

            while (sz * remaining_z > 0) {
                const step = sz * Math.min(Math.abs(remaining_z), 0.1);
                remaining_z -= step;

                const collision_z = check_bomb_chunk_collision(
                    chunks,
                    {
                        x: this.pos.x,
                        y: this.pos.y,
                        z: this.pos.z + step
                    }
                );

                if (collision_z === null) {
                    this.pos.z += step;
                } else {
                    if (sz > 0) {
                        this.pos.z = collision_z.min_z - 1;
                    } else if (sz < 0) {
                        this.pos.z = collision_z.max_z;
                    }
                    this.velocity.z = 0;
                    break;
                }
            }

            while (sy * remaining_y) {
                const step = sy * Math.min(Math.abs(remaining_y), 0.1);
                remaining_y -= step;

                const collision_y = check_bomb_chunk_collision(
                    chunks,
                    {
                        x: this.pos.x,
                        y: this.pos.y + step,
                        z: this.pos.z
                    }
                );

                if (collision_y === null) {
                    this.pos.y += step;
                } else {
                    if (sy > 0) {
                        this.pos.y = collision_y.min_y - 1;
                    } else if (sy < 0) {
                        this.pos.y = collision_y.max_y;
                    }
                    this.velocity.y = 0;
                    break;
                }
            }

            this.velocity.y -= GRAVITY * delta_time;
            this.velocity.x -= Math.sign(this.velocity.x) * Math.min(0.5, Math.abs(this.velocity.x));
            this.velocity.z -= Math.sign(this.velocity.z) * Math.min(0.5, Math.abs(this.velocity.z));
        }
    }
}
