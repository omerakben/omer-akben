// A frame of style 2 at 0.22 seconds doubles as the server-rendered poster.
// The small version uses the shader's 16 px simplifications.
export function ShaderBlobFallback() {
  return (
    <span className="eclipse-still absolute inset-0 rounded-full bg-cover" />
  );
}
