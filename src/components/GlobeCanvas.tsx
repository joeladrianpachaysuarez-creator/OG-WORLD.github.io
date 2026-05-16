import { useEffect, useRef } from 'react';
import {
  Scene, WebGLRenderer, PerspectiveCamera,
  BufferGeometry, BufferAttribute, Points, PointsMaterial,
  AmbientLight, DirectionalLight, Vector3,
  SphereGeometry, Mesh, ShaderMaterial, TextureLoader,
  MeshPhongMaterial, BackSide,
  type Texture,
} from 'three';

const TEX = {
  day:    'https://unpkg.com/three-globe@2.30.0/example/img/earth-blue-marble.jpg',
  night:  'https://unpkg.com/three-globe@2.30.0/example/img/earth-night.jpg',
  clouds: 'https://unpkg.com/three-globe@2.30.0/example/img/earth-clouds.png',
  spec:   'https://unpkg.com/three-globe@2.30.0/example/img/earth-water.png',
};

const EARTH_VERT = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main(){
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position,1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
  }
`;

const EARTH_FRAG = `
  uniform sampler2D tDay;
  uniform sampler2D tNight;
  uniform sampler2D tSpec;
  uniform vec3 uSunDir;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main(){
    vec3 N = normalize(vNormal);
    vec3 L = normalize(uSunDir);
    float diff = dot(N, L);
    float blend = smoothstep(-0.22, 0.30, diff);
    vec3 dayCol   = texture2D(tDay,   vUv).rgb;
    vec3 nightCol = texture2D(tNight, vUv).rgb * 1.6;
    vec3 baseCol  = mix(nightCol, dayCol, blend);
    float specMask = texture2D(tSpec, vUv).r;
    vec3 V = normalize(-vPosition);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N,H),0.0), 80.0) * specMask * 0.55 * max(diff,0.0);
    vec3 specCol = vec3(0.80,0.68,0.42) * spec;
    float rim = pow(1.0 - max(dot(N,V),0.0), 4.0) * 0.12;
    vec3 rimCol = vec3(0.20,0.40,0.90) * rim;
    gl_FragColor = vec4(baseCol + specCol + rimCol, 1.0);
  }
`;

const ATMO_VERT = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main(){
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position,1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
  }
`;

const ATMO_FRAG = `
  uniform vec3 uSunDir;
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main(){
    vec3 N = normalize(vNormal);
    vec3 V = normalize(-vPosition);
    float fresnel = pow(1.0 - abs(dot(N,V)), 4.2);
    vec3 L = normalize(uSunDir);
    float sunFacing = max(dot(N,L)*0.5+0.5, 0.0);
    vec3 dayAtmo  = vec3(0.18,0.38,0.90) * sunFacing * 0.7;
    vec3 horizCol = vec3(0.80,0.55,0.20) * pow(max(dot(N,L),0.0),8.0) * 0.28;
    gl_FragColor  = vec4(dayAtmo + horizCol, fresnel * 0.42);
  }
`;

interface Props {
  id: string;
  className?: string;
  camZ?: number;
  opacity?: number;
}

export default function GlobeCanvas({ id, className = '', camZ = 3.8, opacity = 1 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const scene = new Scene();
    const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);

    const camera = new PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = camZ;

    const R = 1.0;
    const loader = new TextureLoader();
    loader.crossOrigin = 'anonymous';

    // Stars
    const starV = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const r     = 26 + Math.random() * 8;
      const sp    = Math.sin(phi);
      starV[i * 3]     = r * sp * Math.cos(theta);
      starV[i * 3 + 1] = r * sp * Math.sin(theta);
      starV[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new BufferGeometry();
    starGeo.setAttribute('position', new BufferAttribute(starV, 3));
    scene.add(new Points(starGeo, new PointsMaterial({ color: 0xffffff, size: 0.055, transparent: true, opacity: 0.6 })));

    // Lighting — warm gold sun
    scene.add(new AmbientLight(0x1a1008, 2.0));
    const sunLight = new DirectionalLight(0xfff0d0, 1.1);
    sunLight.position.set(5, 1.5, 3);
    scene.add(sunLight);
    const fillLight = new DirectionalLight(0x081830, 0.22);
    fillLight.position.set(-5, -2, -4);
    scene.add(fillLight);

    const sunDir = new Vector3(5, 1.5, 3).normalize();
    const earthGeo = new SphereGeometry(R, 52, 52);
    let globe: Mesh | null = null;
    let cloudMesh: Mesh | null = null;
    let dayTex: Texture | null = null;
    let specTex: Texture | null = null;
    let built = false;

    function addClouds(t: Texture) {
      const cMat = new MeshPhongMaterial({ map: t, transparent: true, opacity: 0.22, depthWrite: false });
      cloudMesh = new Mesh(new SphereGeometry(R * 1.004, 36, 36), cMat);
      scene.add(cloudMesh);
    }

    function makeGlobe(day: Texture, night: Texture | null, spec: Texture | null) {
      const mat = new ShaderMaterial({
        uniforms: {
          tDay:   { value: day },
          tNight: { value: night ?? day },
          tSpec:  { value: spec ?? day },
          uSunDir:{ value: sunDir },
        },
        vertexShader:   EARTH_VERT,
        fragmentShader: EARTH_FRAG,
      });
      globe = new Mesh(earthGeo, mat);
      scene.add(globe);

      const atmoMat = new ShaderMaterial({
        uniforms:       { uSunDir: { value: sunDir } },
        vertexShader:   ATMO_VERT,
        fragmentShader: ATMO_FRAG,
        transparent:    true,
        side:           BackSide,
        depthWrite:     false,
      });
      scene.add(new Mesh(new SphereGeometry(R * 1.07, 36, 36), atmoMat));
    }

    function tryBuild() {
      if (built || !dayTex) return;
      built = true;
      makeGlobe(dayTex, null, specTex);
    }

    loader.load(TEX.day,    (t) => { dayTex = t; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); tryBuild(); });
    loader.load(TEX.night,  (t) => { if (globe) (globe.material as ShaderMaterial).uniforms['tNight'].value = t; });
    loader.load(TEX.spec,   (t) => { specTex = t; tryBuild(); });
    loader.load(TEX.clouds, (t) => { if (globe) addClouds(t); });

    function resize() {
      const w = canvas!.clientWidth;
      const h = canvas!.clientHeight;
      if (canvas!.width !== w || canvas!.height !== h) {
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
    }
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let rotY = 0;
    let animId: number;
    function animate() {
      animId = requestAnimationFrame(animate);
      rotY += 0.0007;
      if (globe)     globe.rotation.y     = rotY;
      if (cloudMesh) cloudMesh.rotation.y = rotY * 1.05;
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      renderer.dispose();
    };
  }, [camZ]);

  return (
    <canvas
      ref={ref}
      id={id}
      className={`globe-canvas-el ${className}`}
      style={{ opacity }}
    />
  );
}
