//@ts-check

import { set_attribute } from "./gl_functions.js";
import { Mat4 } from "./matrix.js";
import { cube_mesh_index_count } from "./cube_mesh.js";

/** @import { Vec3, Bomb } from "../../types.js" */

const m_matrix = Mat4.identity(Mat4.create());
const mvp_matrix = Mat4.identity(Mat4.create());

/**
 * @param {WebGLRenderingContext} gl
 * @param {Record<string, number>} attribute_locations
 * @param {Record<string, number>} attribute_strides
 * @param {Record<string, number>} uniform_locations
 * @param {WebGLTexture} block_texture
 * @param {Record<string, WebGLBuffer>} webgl_buffer_objects
 * @param {Float32Array} v_matrix
 * @param {Float32Array} p_matrix
 * @param {Array<Bomb>} bombs
 */
export function draw_bombs(
    gl,
    attribute_locations,
    attribute_strides,
    uniform_locations,
    block_texture,
    webgl_buffer_objects,
    v_matrix,
    p_matrix,
    bombs
) {
    const {
        cube_ibo,
        cube_position_vbo,
        bomb_texture_coord_vbo
    } = webgl_buffer_objects;

    gl.bindTexture(gl.TEXTURE_2D, block_texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);

    set_attribute(gl, {
        "position": cube_position_vbo,
        "texture_coord": bomb_texture_coord_vbo
    }, attribute_locations, attribute_strides);
    gl.disableVertexAttribArray(attribute_locations["whiteness"]);
    gl.disableVertexAttribArray(attribute_locations["shade"]);
    gl.vertexAttrib1f(attribute_locations["shade"], 1.0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, cube_ibo);

    for (const b of bombs) {
        if (b.frame % 20 > 10) {
            gl.vertexAttrib1f(attribute_locations["whiteness"], 0.2);
        } else {
            gl.vertexAttrib1f(attribute_locations["whiteness"], 0.6);
        }
        Mat4.identity(m_matrix);
        Mat4.translate(m_matrix, m_matrix, b.pos.x + 0.5, b.pos.y + 0.5, b.pos.z + 0.5);

        Mat4.multiply(mvp_matrix, p_matrix, v_matrix);
        Mat4.multiply(mvp_matrix, mvp_matrix, m_matrix);

        gl.uniformMatrix4fv(uniform_locations["mvp_matrix"], false, mvp_matrix);
        gl.drawElements(gl.TRIANGLES, cube_mesh_index_count, gl.UNSIGNED_SHORT, 0);
    }
}
