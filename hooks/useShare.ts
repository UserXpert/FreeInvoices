export function useShare(onAfterShare?: () => void) {
  async function share(url: string, title: string, text: string, fallback: () => void) {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        onAfterShare?.();
        return;
      } catch {}
    }
    fallback();
  }
  return { share };
}
