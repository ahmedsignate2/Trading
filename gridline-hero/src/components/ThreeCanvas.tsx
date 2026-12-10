import { Canvas } from "@react-three/fiber";
import { SoftShadows } from "@react-three/drei";
import Sculpture from "./Sculpture";

export default function ThreeCanvas({ paused }: { paused: boolean }) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 0, 22], fov: 45 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
    >
      <color attach="background" args={["#ffffff"]} />
      <SoftShadows size={25} samples={10} focus={0.5} />

      <ambientLight intensity={1.0} />
      <directionalLight
        position={[10, 20, 15]}
        intensity={3}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-camera-near={0.5}
        shadow-camera-far={80}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-10, -10, -10]} intensity={1.5} color="#f8fafc" />
      <directionalLight position={[0, 0, 15]} intensity={1.5} color="#ffffff" />

      <Sculpture paused={paused} />
    </Canvas>
  );
}
