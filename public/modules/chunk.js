//@ts-check

import { create_ibo, create_vbo } from "./draw/gl/gl_functions.js";
import {
    CHUNK_SIZE_X,
    CHUNK_SIZE_Y,
    CHUNK_SIZE_Z,

    BLOCK_TEXTURECOORD
} from "./config.js";

/**
 * @param {number} x
 * @param {number} z
 * @returns {string}
 */
export function get_chunk_key(x, z) {
    return `${x}_${z}`;
}

/**
 * @param {string} key
 * @returns {{x: number, z: number}} 
 */
export function parse_chunk_key(key) {
    const [str_x, str_z] = key.split("_");
    return {
        x: Number(str_x),
        z: Number(str_z)
    };
}

export class Chunk {
    /**
     * @param {number} x
     * @param {number} z
     */
    constructor(x, z) {
        this.x = x * CHUNK_SIZE_X;
        this.z = z * CHUNK_SIZE_Z;
        /** @type {Array<Array<Array<{ type: number, stage: number }>>> | null} */
        this.map = null;

        this.index_count = null;
        this.ibo = null;
        this.position_vbo = null;
        this.texture_coord_vbo = null;
        this.whiteness_vbo = null;
        this.shade_vbo = null;
    }

    /**
     * @param {Array<Array<Array<{ type: number, stage: number }>>> | null} map
     */
    set_map(map) {
        this.map = map;
    }

    /**
     * @param {WebGLRenderingContext} gl
     */
    delete_buffer(gl) {
        if (this.ibo !== null) {
            gl.deleteBuffer(this.ibo);
            this.ibo = null;
        }
        if (this.position_vbo !== null) {
            gl.deleteBuffer(this.position_vbo);
            this.position_vbo = null;
        }
        if (this.texture_coord_vbo !== null) {
            gl.deleteBuffer(this.texture_coord_vbo);
            this.texture_coord_vbo = null;
        }
        if (this.whiteness_vbo !== null) {
            gl.deleteBuffer(this.whiteness_vbo);
            this.whiteness_vbo = null;
        }
        if (this.shade_vbo !== null) {
            gl.deleteBuffer(this.shade_vbo);
            this.shade_vbo = null;
        }
    }

    /**
     * @param {WebGLRenderingContext} gl
     */
    generate_mesh(gl) {
        this.delete_buffer(gl);
        if (this.map === null) {
            return;
        }
        this.index_count = 0;
        let index_offset = 0;
        let pos = [];
        let idx = [];
        let tex_coord = [];
        let whiteness = [];
        let shade = [];


        for (let x = 0; x < CHUNK_SIZE_X; x++) {
            for (let y = 0; y < CHUNK_SIZE_Y; y++) {
                for (let z = 0; z < CHUNK_SIZE_Z; z++) {
                    if (this.isAir(x, y, z)) {
                        continue;
                    }
                    const world_X = x + this.x;
                    const world_z = z + this.z;

                    const stage = this.map[x][y][z].stage;

                    if (this.isAir(x, y, z + 1)) {
                        pos.push(world_X, y, world_z + 1);
                        pos.push(world_X + 1, y, world_z + 1);
                        pos.push(world_X + 1, y + 1, world_z + 1);
                        pos.push(world_X, y + 1, world_z + 1);

                        idx.push(index_offset + 0, index_offset + 1, index_offset + 2);
                        idx.push(index_offset + 0, index_offset + 2, index_offset + 3);
                        index_offset += 4;
                        this.index_count += 6;

                        tex_coord.push(...BLOCK_TEXTURECOORD[this.map[x][y][z].type]["front"]);

                        const w = (8.0 - stage) / 8;
                        whiteness.push(w, w, w, w);

                        shade.push(0.9, 0.9, 0.9, 0.9);
                    }

                    if (this.isAir(x, y, z - 1)) {
                        pos.push(world_X + 1, y, world_z);
                        pos.push(world_X, y, world_z);
                        pos.push(world_X, y + 1, world_z);
                        pos.push(world_X + 1, y + 1, world_z);

                        idx.push(index_offset + 0, index_offset + 1, index_offset + 2);
                        idx.push(index_offset + 0, index_offset + 2, index_offset + 3);
                        index_offset += 4;
                        this.index_count += 6;

                        tex_coord.push(...BLOCK_TEXTURECOORD[this.map[x][y][z].type]["back"]);

                        const w = (8.0 - stage) / 8;
                        whiteness.push(w, w, w, w);

                        shade.push(0.5, 0.5, 0.5, 0.5);
                    }

                    if (this.isAir(x + 1, y, z)) {
                        pos.push(world_X + 1, y, world_z + 1);
                        pos.push(world_X + 1, y, world_z);
                        pos.push(world_X + 1, y + 1, world_z);
                        pos.push(world_X + 1, y + 1, world_z + 1);

                        idx.push(index_offset + 0, index_offset + 1, index_offset + 2);
                        idx.push(index_offset + 0, index_offset + 2, index_offset + 3);
                        index_offset += 4;
                        this.index_count += 6;

                        tex_coord.push(...BLOCK_TEXTURECOORD[this.map[x][y][z].type]["right"]);

                        const w = (8.0 - stage) / 8;
                        whiteness.push(w, w, w, w);

                        shade.push(0.8, 0.8, 0.8, 0.8);
                    }

                    if (this.isAir(x - 1, y, z)) {
                        pos.push(world_X, y, world_z);
                        pos.push(world_X, y, world_z + 1);
                        pos.push(world_X, y + 1, world_z + 1);
                        pos.push(world_X, y + 1, world_z);

                        idx.push(index_offset + 0, index_offset + 1, index_offset + 2);
                        idx.push(index_offset + 0, index_offset + 2, index_offset + 3);
                        index_offset += 4;
                        this.index_count += 6;

                        tex_coord.push(...BLOCK_TEXTURECOORD[this.map[x][y][z].type]["left"]);

                        const w = (8.0 - stage) / 8;
                        whiteness.push(w, w, w, w);

                        shade.push(0.6, 0.6, 0.6, 0.6);
                    }

                    if (this.isAir(x, y + 1, z)) {
                        pos.push(world_X, y + 1, world_z + 1);
                        pos.push(world_X + 1, y + 1, world_z + 1);
                        pos.push(world_X + 1, y + 1, world_z);
                        pos.push(world_X, y + 1, world_z);

                        idx.push(index_offset + 0, index_offset + 1, index_offset + 2);
                        idx.push(index_offset + 0, index_offset + 2, index_offset + 3);
                        index_offset += 4;
                        this.index_count += 6;

                        tex_coord.push(...BLOCK_TEXTURECOORD[this.map[x][y][z].type]["top"]);

                        const w = (8.0 - stage) / 8;
                        whiteness.push(w, w, w, w);

                        shade.push(0.9, 0.9, 0.9, 0.9);
                    }

                    if (this.isAir(x, y - 1, z)) {
                        pos.push(world_X, y, world_z);
                        pos.push(world_X + 1, y, world_z);
                        pos.push(world_X + 1, y, world_z + 1);
                        pos.push(world_X, y, world_z + 1);

                        idx.push(index_offset + 0, index_offset + 1, index_offset + 2);
                        idx.push(index_offset + 0, index_offset + 2, index_offset + 3);
                        index_offset += 4;
                        this.index_count += 6;

                        tex_coord.push(...BLOCK_TEXTURECOORD[this.map[x][y][z].type]["bottom"]);

                        const w = (8.0 - stage) / 8;
                        whiteness.push(w, w, w, w);

                        shade.push(0.4, 0.4, 0.4, 0.4);
                    }
                }
            }
        }

        this.ibo = create_ibo(gl, idx);
        if (this.ibo === null) {
            throw new Error("create_ibo");
        }

        this.position_vbo = create_vbo(gl, pos);
        this.texture_coord_vbo = create_vbo(gl, tex_coord);
        this.whiteness_vbo = create_vbo(gl, whiteness);
        this.shade_vbo = create_vbo(gl, shade);
        if (
            this.position_vbo === null ||
            this.texture_coord_vbo === null ||
            this.whiteness_vbo === null ||
            this.shade_vbo === null
        ) {
            throw new Error("create_vbo");
        }
    }

    /**
     * @param {number} x
     * @param {number} y
     * @param {number} z
     */
    isAir(x, y, z) {
        if (this.map === null) {
            return true;
        }

        if (x < 0 || y < 0 || z < 0 || x >= CHUNK_SIZE_X || y >= CHUNK_SIZE_Y || z >= CHUNK_SIZE_Z) {
            return true;
        }
        return (this.map[x][y][z].type === 0);
    }
}
