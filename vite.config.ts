export default defineConfig({
  base: '/streamingApp/',
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
  },
});
