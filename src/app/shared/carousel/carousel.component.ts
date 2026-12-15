
import {
  Component,
  ElementRef,
  Input,
  QueryList,
  ViewChild,
  ViewChildren,
  AfterViewInit,
  OnDestroy,
} from '@angular/core';

import { CommonModule } from '@angular/common';

export interface CarouselSlide {
  image: string;
  video?: string;
  alt?: string;
}

@Component({
  standalone: true,
  selector: 'app-carousel',
  imports: [CommonModule],
  templateUrl: './carousel.component.html',
  styleUrls: ['./carousel.component.scss'],
})
export class CarouselComponent implements AfterViewInit, OnDestroy {

  @Input() slides: CarouselSlide[] = [];
  @Input() description = '';

  @ViewChild('viewport')
  viewport!: ElementRef<HTMLElement>;

  @ViewChildren('slide')
  slideElements!: QueryList<ElementRef<HTMLElement>>;

  @ViewChildren('videoSlide')
  videoElements!: QueryList<ElementRef<HTMLVideoElement>>;

  currentIndex = 0;

  private videoObserver?: IntersectionObserver;
  private visibleVideos = new WeakSet<HTMLVideoElement>();

  ngAfterViewInit(): void {
    this.initVideoObserver();

    this.videoElements.changes.subscribe(() => {
      this.observeVideos();
    });
  }

  private initVideoObserver(): void {

    if (!('IntersectionObserver' in window)) {
      this.videoElements.forEach(({ nativeElement }) => {
        this.prepareVideo(nativeElement);
        this.playVideo(nativeElement);
      });
      return;
    }

    this.videoObserver = new IntersectionObserver(
      (entries) => {

        entries.forEach((entry) => {
          const video = entry.target as HTMLVideoElement;

          if (entry.isIntersecting) {
            this.visibleVideos.add(video);
            this.playVideo(video);
          } else {
            this.visibleVideos.delete(video);
            video.pause();
          }
        });

      },
      {
        root: this.viewport.nativeElement,
        threshold: 0.25,
      }
    );

    this.observeVideos();
  }

  private observeVideos(): void {

    this.videoElements.forEach(({ nativeElement }) => {

      const video = nativeElement;

      this.prepareVideo(video);

      this.videoObserver?.observe(video);

    });

  }

  private prepareVideo(video: HTMLVideoElement): void {

    video.muted = true;
    video.defaultMuted = true;
    video.autoplay = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');

    video.addEventListener('canplay', () => {
      if (this.visibleVideos.has(video)) {
        this.playVideo(video);
      }
    });

  }

  private playVideo(video: HTMLVideoElement): void {

    video.muted = true;

    const promise = video.play();

    if (promise !== undefined) {
      promise.catch((error) => {
        console.warn('Video autoplay blocked:', error);
      });
    }

  }

  goToSlide(index: number): void {

    const total = this.slides.length;
    if (!total) return;

    this.currentIndex = Math.max(0, Math.min(index, total - 1));

    const viewport = this.viewport.nativeElement;
    const slide = this.slideElements.get(this.currentIndex)?.nativeElement;

    if (!slide) return;

    const viewportRect = viewport.getBoundingClientRect();
    const slideRect = slide.getBoundingClientRect();

    const position = viewport.scrollLeft + slideRect.left - viewportRect.left;

    viewport.scrollTo({
      left: position,
      behavior: 'smooth',
    });

  }

  nextSlide(): void {
    if (this.currentIndex < this.slides.length - 1) {
      this.goToSlide(this.currentIndex + 1);
    }
  }

  prevSlide(): void {
    if (this.currentIndex > 0) {
      this.goToSlide(this.currentIndex - 1);
    }
  }

  ngOnDestroy(): void {
    this.videoObserver?.disconnect();
  }

}
