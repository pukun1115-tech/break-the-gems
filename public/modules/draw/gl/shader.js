export const vertex_shader_source = `
    attribute vec3 position;
    attribute vec2 texture_coord;
    attribute float whiteness;
    attribute float shade;

    uniform mat4 mvp_matrix;

    varying vec2 v_texture_coord;
    varying float v_whiteness;
    varying float v_shade;

    void main(void) {
        v_texture_coord = texture_coord;
        v_whiteness = whiteness;
        v_shade = shade;
        gl_Position = mvp_matrix * vec4(position, 1.0);
    }
`;

export const fragment_shader_source = `
    precision mediump float;

    uniform sampler2D texture;

    varying vec2 v_texture_coord;
    varying float v_whiteness;
    varying float v_shade;

    void main(void) {
        vec4 tex_color = texture2D(texture, v_texture_coord);
        float whiteness = clamp(v_whiteness, 0.0, 1.0);
        float shade = clamp(v_shade, 0.0, 1.0);
        vec3 color = mix(tex_color.rgb, vec3(1.0), whiteness);
        color = mix(vec3(0.0), color, shade);
        gl_FragColor = vec4(color, tex_color.a);
    }
`;

/**
 * @param {WebGLRenderingContext} gl
 * @param {WebGLProgram} prg
 * @returns {Record<string, number>}
 */
export function get_attribute_locations(gl, prg) {
    return {
        "position": gl.getAttribLocation(prg, "position"),
        "texture_coord": gl.getAttribLocation(prg, "texture_coord"),
        "whiteness": gl.getAttribLocation(prg, "whiteness"),
        "shade": gl.getAttribLocation(prg, "shade")
    };
}

/**
 * @returns {Record<string, number>}
 */
export function get_attribute_strides() {
    return {
        "position": 3,
        "texture_coord": 2,
        "whiteness": 1,
        "shade": 1
    };
}

/**
 * @param {WebGLRenderingContext} gl
 * @param {WebGLProgram} prg
 * @returns {Record<string, WebGLUniformLocation | null>}
 */
export function get_uniform_locations(gl, prg) {
    return {
        "mvp_matrix": gl.getUniformLocation(prg, "mvp_matrix"),
        "texture": gl.getUniformLocation(prg, "texture"),
    }
}
