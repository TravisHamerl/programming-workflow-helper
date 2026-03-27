// Full-screen image viewer overlay

export class LightboxManager {
  private overlay: HTMLElement;
  private img: HTMLImageElement;
  private caption: HTMLElement;
  private images: { src: string; caption: string }[] = [];
  private currentIndex = 0;

  constructor() {
    this.overlay = document.getElementById("lightbox")!;
    this.img = document.getElementById("lightbox-img") as HTMLImageElement;
    this.caption = document.getElementById("lightbox-caption")!;

    // Close on backdrop click
    this.overlay.querySelector(".lightbox-backdrop")?.addEventListener("click", () => this.close());

    // Close on Escape, navigate with arrows
    document.addEventListener("keydown", (e) => {
      if (!this.isOpen()) return;
      if (e.key === "Escape") this.close();
      if (e.key === "ArrowRight") this.next();
      if (e.key === "ArrowLeft") this.prev();
    });
  }

  isOpen(): boolean {
    return !this.overlay.classList.contains("hidden");
  }

  open(src: string, captionText: string, allImages?: { src: string; caption: string }[]) {
    if (allImages) {
      this.images = allImages;
      this.currentIndex = allImages.findIndex((img) => img.src === src);
      if (this.currentIndex < 0) this.currentIndex = 0;
    } else {
      this.images = [{ src, caption: captionText }];
      this.currentIndex = 0;
    }

    this.showCurrent();
    this.overlay.classList.remove("hidden");
  }

  close() {
    this.overlay.classList.add("hidden");
  }

  private next() {
    if (this.images.length <= 1) return;
    this.currentIndex = (this.currentIndex + 1) % this.images.length;
    this.showCurrent();
  }

  private prev() {
    if (this.images.length <= 1) return;
    this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
    this.showCurrent();
  }

  private showCurrent() {
    const item = this.images[this.currentIndex];
    this.img.src = item.src;
    this.img.alt = item.caption || "";
    this.caption.textContent = item.caption || "";
    this.caption.style.display = item.caption ? "block" : "none";
  }
}
