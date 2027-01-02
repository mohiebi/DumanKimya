import { useEffect, useRef } from 'react';
const vertex = `
attribute vec2 point;
varying vec2 uv;
void main(){
    uv=vec2(0.5)+vec2(point.x,-point.y)*0.5;
    gl_Position=vec4(point,0.,1.);
}`;

const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D first, second;
uniform vec2 cropA, cropB;
uniform float phase, progress;
uniform bool continuous;

// Use the same displacement on both sides of each chapter boundary.
void main(){
    float wave=sin(uv.y*6.0+progress*9.0+sin(uv.x*4.0));
    float ripple=sin(uv.x*11.0+uv.y*8.0+progress*16.0);
    vec2 bend=vec2(wave, ripple*0.38);
    vec2 p=uv+0.026*bend;
    float front=0.16+uv.y*0.64+wave*0.08+ripple*0.03;
    float mixAmount=smoothstep(front-0.26,front+0.26,phase*1.6-0.3);
    if (continuous) {
        // Keep both materials registered as the crystal front follows the streams.
        float edge = 0.41 + 0.38 * uv.x + 0.045 * wave + 0.025 * ripple;
        mixAmount = smoothstep(edge - 0.26, edge + 0.26, phase * 1.2);
        vec2 shift = vec2(0.18 * (1.0 - cropA.x), 0.0);
        vec3 liquid = texture2D(first, (p-0.5)*cropA+0.5+shift).rgb;
        vec3 crystal = texture2D(second, (p-0.5)*cropB+0.5+shift).rgb;
        gl_FragColor = vec4(mix(liquid, crystal, mixAmount), 1.0);
        return;
    }
    vec2 offset=bend*0.115;
    vec3 a=texture2D(first,(p-0.5+offset*mixAmount)*cropA+0.5).rgb;
    vec3 b=texture2D(second,(p-0.5-offset*(1.0-mixAmount))*cropB+0.5).rgb;
    gl_FragColor=vec4(mix(a,b,mixAmount),1.);
}`;

function mountGlass(canvas: HTMLCanvasElement) {
    const reader = canvas.closest('.morph-story');
    if (!reader) return;
    const sections = Array.from(
        reader.querySelectorAll<HTMLElement>('[data-scene]'),
    );
    const sources = sections.map((section) => section.dataset.scene!);
    if (!sources.length) return;
    const gl = canvas.getContext('webgl', { antialias: false, depth: false });
    if (!gl) return;
    const program = gl.createProgram();
    if (!program) return;
    for (const [kind, source] of [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
        const shader = gl.createShader(kind);
        if (!shader) continue;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 3, -1, -1, 3]),
        gl.STATIC_DRAW,
    );
    const point = gl.getAttribLocation(program, 'point');
    gl.enableVertexAttribArray(point);
    gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const phase = uniform('phase'),
        progress = uniform('progress'),
        crops = [uniform('cropA'), uniform('cropB')];
    gl.uniform1i(uniform('first'), 0);
    gl.uniform1i(uniform('second'), 1);
    const continuous = reader.classList.contains('home-scenes');
    gl.uniform1i(uniform('continuous'), Number(continuous));

    const textures = sources.map(() => gl.createTexture());
    let frame = 0,
        loaded = 0;
    const images = sources.map((src, i) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => {
            gl.bindTexture(gl.TEXTURE_2D, textures[i]);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(
                gl.TEXTURE_2D,
                gl.TEXTURE_WRAP_S,
                gl.CLAMP_TO_EDGE,
            );
            gl.texParameteri(
                gl.TEXTURE_2D,
                gl.TEXTURE_WRAP_T,
                gl.CLAMP_TO_EDGE,
            );
            gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                image,
            );
            loaded++;
            queue();
        };
        image.src = src;
        return image;
    });
    const queue = () => {
        if (frame || loaded !== images.length) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            const bounds = reader.getBoundingClientRect();
            const height = canvas.clientHeight,
                width = canvas.clientWidth;
            if (!width || !height || bounds.bottom < 0 || bounds.top > height)
                return;
            const scale = Math.min(
                window.devicePixelRatio,
                1600 / Math.max(width, height),
            );
            const w = Math.round(width * scale),
                h = Math.round(height * scale);
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
                gl.viewport(0, 0, w, h);
            }
            const amount = Math.max(
                0,
                Math.min(1, -bounds.top / Math.max(1, bounds.height - height)),
            );
            // Anchor each texture to its section, including variable-height mobile chapters.
            const center = height / 2;
            const centers = continuous
                ? []
                : sections.map((section) => {
                      const rect = section.getBoundingClientRect();
                      return rect.top + rect.height / 2;
                  });
            const next = centers.findIndex((y) => y > center);
            const current = continuous
                ? 0
                : next < 0
                  ? centers.length - 1
                  : Math.max(0, next - 1);
            const blend =
                next > 0
                    ? (center - centers[current]) /
                      (centers[next] - centers[current])
                    : 0;
            gl.uniform1f(progress, continuous ? amount * 0.4 : amount);
            gl.uniform1f(phase, continuous ? amount : blend);
            crops.forEach((location, i) => {
                const index = Math.min(current + i, images.length - 1);
                const image = images[index];
                const ratio = ((width / height) * image.height) / image.width;
                gl.activeTexture(gl.TEXTURE0 + i);
                gl.bindTexture(gl.TEXTURE_2D, textures[index]);
                gl.uniform2f(
                    location,
                    Math.min(1, ratio),
                    Math.min(1, 1 / ratio),
                );
            });
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            canvas.dataset.ready = 'true';
        });
    };
    const resize = new ResizeObserver(queue);
    const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
            resize.observe(reader);
            window.addEventListener('scroll', queue, { passive: true });
            queue();
        } else {
            resize.disconnect();
            window.removeEventListener('scroll', queue);
        }
    });
    observer.observe(reader);
    return () => {
        delete canvas.dataset.ready;
        cancelAnimationFrame(frame);
        resize.disconnect();
        observer.disconnect();
        window.removeEventListener('scroll', queue);
        images.forEach((image) => {
            image.onload = null;
        });
        textures.forEach((texture) => gl.deleteTexture(texture));
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
    };
}

export function ScrollMorph({ fallback }: { fallback: string }) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let dispose: (() => void) | undefined;
        const sync = () => {
            dispose?.();
            canvas.hidden = motion.matches;
            dispose = motion.matches ? undefined : mountGlass(canvas);
        };
        const preload = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                preload.disconnect();
                sync();
                motion.addEventListener('change', sync);
                canvas.addEventListener('webglcontextrestored', sync);
            },
            { rootMargin: '480px 0px' },
        );
        preload.observe(canvas);
        return () => {
            preload.disconnect();
            dispose?.();
            motion.removeEventListener('change', sync);
            canvas.removeEventListener('webglcontextrestored', sync);
        };
    }, []);
    return (
        <div className="morph-boundary" aria-hidden="true">
            <div
                className="morph-layer"
                style={{ backgroundImage: `url("${fallback}")` }}
            >
                <canvas ref={ref} />
            </div>
        </div>
    );
}
