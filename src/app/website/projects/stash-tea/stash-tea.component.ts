import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CarouselComponent, CarouselSlide } from 'src/app/shared/carousel/carousel.component';
import { LandfrostCardComponent } from 'src/app/shared/landfrost-card/landfrost-card.component';
import { JellyCardComponent } from 'src/app/shared/jelly-card/jelly-card.component';

@Component({
  standalone: true,
  selector: 'app-stash-tea',
  imports: [
    CommonModule,
    RouterLink,
    CarouselComponent,
    LandfrostCardComponent,
    JellyCardComponent
],
  templateUrl: './stash-tea.component.html',
  styleUrls: ['./stash-tea.component.scss'],
})
export class StashTeaComponent {

  isScrolled = false;
  private lastScrollPosition = 0;

  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    const currentScrollPosition = window.scrollY;

    if (currentScrollPosition > this.lastScrollPosition) {
      // Scroll hacia abajo
      this.isScrolled = true;
    } else if (currentScrollPosition < this.lastScrollPosition) {
      // Scroll hacia arriba
      this.isScrolled = false;
    }

    this.lastScrollPosition = currentScrollPosition;
  }

  @ViewChildren(CarouselComponent)
  carousels!: QueryList<CarouselComponent>;

  @ViewChild('storyVideo')
  storyVideo?: ElementRef<HTMLVideoElement>;

  private videoCleanupFns: Array<() => void> = [];

  ngAfterViewInit(): void {
    this.initStoryVideo();
  }

  private initStoryVideo(): void {
    const video = this.storyVideo?.nativeElement;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;

    const startPlayback = () => {
      if (video.paused) {
        video.play().catch(() => {
          // Autoplay policy prevented immediate playback; interaction handler will trigger it
        });
      }
    };

    // Trigger immediate playback
    startPlayback();

    const onCanPlay = () => startPlayback();
    const onLoadedMetadata = () => startPlayback();
    const onEnded = () => {
      video.currentTime = 0;
      startPlayback();
    };
    const onVisibilityChange = () => {
      if (!document.hidden) {
        startPlayback();
      }
    };

    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('ended', onEnded);
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Interaction fallback for restrictive mobile browsers / battery saving modes
    const interactionEvents = ['touchstart', 'touchend', 'click', 'scroll'];
    const onFirstInteraction = () => {
      startPlayback();
      interactionEvents.forEach((evt) => window.removeEventListener(evt, onFirstInteraction));
    };
    interactionEvents.forEach((evt) =>
      window.addEventListener(evt, onFirstInteraction, { passive: true, once: true })
    );

    this.videoCleanupFns.push(() => {
      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('ended', onEnded);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      interactionEvents.forEach((evt) => window.removeEventListener(evt, onFirstInteraction));
    });
  }


  goToSlide(carouselIndex: number, slideIndex: number): void {
    const carousel = this.carousels.get(carouselIndex);
    carousel?.goToSlide(slideIndex);
  }

  nextSlide(carouselIndex: number): void {
    const carousel = this.carousels.get(carouselIndex);
    carousel?.nextSlide();
  }

  prevSlide(carouselIndex: number): void {
    const carousel = this.carousels.get(carouselIndex);
    carousel?.prevSlide();
  }

  private readonly imagePathST = 'assets/images/projects/stash-tea';

  firstSlides: CarouselSlide[] = Array.from({ length: 6 }, (_, i) => ({
    image: `${this.imagePathST}/carousel-1/img-${i + 1}.webp`,
    alt: `Stash Tea creative concept ${i + 1}`,
  }));

  secondSlides: CarouselSlide[] = Array.from({ length: 5 }, (_, i) => ({
    image: `${this.imagePathST}/carousel-2/img-${i + 1}.webp`,
    alt: `Stash Tea design exploration ${i + 1}`,
  }));

  thirdSlides: CarouselSlide[] = [
    {
      image: '',
      video: 'assets/images/projects/stash-tea/carousel-3/img-1.mp4',
      alt: 'Stash Tea video 1',
    },
    {
      image: '',
      video: 'assets/images/projects/stash-tea/carousel-3/img-2.mp4',
      alt: 'Stash Tea video 2',
    },
    { image: `${this.imagePathST}/carousel-3/img-3.webp`, alt: 'Stash Tea design exploration 3' },
    { image: `${this.imagePathST}/carousel-3/img-4.webp`, alt: 'Stash Tea design exploration 4' },
    {
      image: '',
      video: 'assets/images/projects/stash-tea/carousel-3/img-5.mp4',
      alt: 'Stash Tea video 5',
    },
    { image: `${this.imagePathST}/carousel-3/img-6.webp`, alt: 'Stash Tea design exploration 6' },
    { image: `${this.imagePathST}/carousel-3/img-7.webp`, alt: 'Stash Tea design exploration 7' },
  ];

  fourthSlides: CarouselSlide[] = Array.from({ length: 6 }, (_, i) => ({
    image: `${this.imagePathST}/carousel-4/img-${i + 1}.webp`,
    alt: `Stash Tea design exploration ${i + 1}`,
  }));
}
