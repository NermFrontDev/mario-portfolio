import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { LatitudCardComponent } from 'src/app/shared/latitud-card/latitud-card.component';
import { FerraraCardComponent } from 'src/app/shared/ferrara-card/ferrara-card.component';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ProjectsCardsComponent } from 'src/app/shared/projects-cards/projects-cards.component';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [
    CommonModule,
    ProjectsCardsComponent
],
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.scss'],
})
export class AboutComponent implements AfterViewInit, OnDestroy {
  @ViewChild('aboutRoot')
  aboutRoot!: ElementRef<HTMLElement>;

  private context?: gsap.Context;

  private mediaQuery?: gsap.MatchMedia;

  private isDestroyed = false;

  ngAfterViewInit(): void {
    this.context = gsap.context(() => {
      this.initImageSequence();

      this.initHorizontalScroll();
    }, this.aboutRoot.nativeElement);

    requestAnimationFrame(() => {
      if (!this.isDestroyed) {
        ScrollTrigger.refresh();
      }
    });

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!this.isDestroyed) {
          ScrollTrigger.refresh();
        }
      });
    }
  }

  /**
   * ==========================================
   * IMAGE SEQUENCE
   * ==========================================
   *
   * Desplaza y redimensiona la imagen compartida desde
   * la derecha del Hero (.image-start-slot) hasta el centro
   * debajo del párrafo de la segunda sección (.image-final-slot),
   * funcionando de forma reversible al hacer scroll hacia abajo y arriba.
   */

  private initImageSequence(): void {
    const root = this.aboutRoot.nativeElement;

    const intro = root.querySelector('.intro-sequence') as HTMLElement;

    const startSlot = root.querySelector('.image-start-slot') as HTMLElement;

    const finalSlot = root.querySelector('.image-final-slot') as HTMLElement;

    const visual = root.querySelector('.sequence-visual') as HTMLElement;

    const images = gsap.utils.toArray<HTMLElement>('.sequence-frame', visual);

    const counter = root.querySelector('.image-counter') as HTMLElement;

    if (!intro || !startSlot || !finalSlot || !visual || images.length === 0) {
      return;
    }

    const getBounds = (slot: HTMLElement) => {
      const introRect = intro.getBoundingClientRect();
      const slotRect = slot.getBoundingClientRect();

      return {
        x: slotRect.left - introRect.left,
        y: slotRect.top - introRect.top,
        width: slotRect.width,
        height: slotRect.height,
      };
    };

    const getNavbarOffset = (): number => {
      const nav = document.querySelector('app-navbar .navbar') as HTMLElement | null;
      return nav ? Math.floor(nav.getBoundingClientRect().height) : 0;
    };

    // Estado inicial de las imágenes.

    gsap.set(images, {
      autoAlpha: 0,
      scale: 1.04,
    });

    gsap.set(images[0], {
      autoAlpha: 1,
      scale: 1,
    });

    // Estado inicial de la imagen principal alineada al slot de la derecha.

    const initialBounds = getBounds(startSlot);

    gsap.set(visual, {
      position: 'absolute',
      top: 0,
      left: 0,
      x: initialBounds.x,
      y: initialBounds.y,
      width: initialBounds.width,
      height: initialBounds.height,
      borderRadius: 18,
    });

    /**
     * TIMELINE PRINCIPAL
     */

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: intro,

        start: () => `top top+=${getNavbarOffset()}`,

        endTrigger: finalSlot,

        end: 'bottom 88%',

        scrub: 0.6,

        invalidateOnRefresh: true,

        onUpdate: (self) => {
          const progress = self.progress;
          const total = images.length;
          const frame = Math.min(total - 1, Math.floor(progress * total));

          if (counter) {
            counter.textContent = `${String(frame + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
          }
        },

        onLeave: () => {
          if (counter) {
            const total = String(images.length).padStart(2, '0');
            counter.textContent = `${total} / ${total}`;
          }
        },

        onLeaveBack: () => {
          if (counter) {
            const total = String(images.length).padStart(2, '0');
            counter.textContent = `01 / ${total}`;
          }
        },
      },
    });

    /**
     * MOVIMIENTO BIDIRECCIONAL: DERECHA (HERO) -> CENTRO DEBAJO DEL PÁRRAFO
     */

    timeline.fromTo(
      visual,
      {
        x: () => getBounds(startSlot).x,
        y: () => getBounds(startSlot).y,
        width: () => getBounds(startSlot).width,
        height: () => getBounds(startSlot).height,
        borderRadius: 18,
      },
      {
        x: () => getBounds(finalSlot).x,
        y: () => getBounds(finalSlot).y,
        width: () => getBounds(finalSlot).width,
        height: () => getBounds(finalSlot).height,
        borderRadius: 12,
        duration: 1,
        ease: 'none',
      },
      0,
    );

    /**
     * CAMBIO DE LAS 10 IMÁGENES
     */

    for (let i = 0; i < images.length - 1; i++) {
      const position = (i + 0.5) / images.length;
      const fadeDuration = 0.04 / images.length;

      timeline.to(
        images[i],
        {
          autoAlpha: 0,
          duration: fadeDuration,
          ease: 'none',
        },
        position,
      );

      timeline.to(
        images[i + 1],
        {
          autoAlpha: 1,
          scale: 1,
          duration: fadeDuration,
          ease: 'none',
        },
        position,
      );
    }
  }

  /**
   * ==========================================
   * HORIZONTAL SLIDES
   * ==========================================
   *
   * Convierte el scroll vertical en horizontal.
   *
   * Incluye un breve delay al entrar (antes de
   * iniciar el desplazamiento) y otro breve delay
   * al terminar antes de continuar a la siguiente sección.
   */

  private initHorizontalScroll(): void {
    const root = this.aboutRoot.nativeElement;

    const section = root.querySelector('.horizontal-section') as HTMLElement;

    const track = root.querySelector('.horizontal-track') as HTMLElement;

    if (!section || !track) return;

    this.mediaQuery = gsap.matchMedia();

    this.mediaQuery.add('(min-width: 768px)', () => {
      const getIntroDelay = (): number => {
        return Math.round(window.innerHeight * 0.35);
      };

      const getDistance = (): number => {
        return Math.max(0, track.scrollWidth - window.innerWidth);
      };

      const getExtraScroll = (): number => {
        return Math.round(window.innerHeight * 0.45);
      };

      const getTotalDistance = (): number => {
        return getIntroDelay() + getDistance() + getExtraScroll();
      };

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,

          start: 'top top',

          end: () => `+=${getTotalDistance()}`,

          pin: true,

          scrub: 1,

          anticipatePin: 1,

          invalidateOnRefresh: true,
        },
      });

      // Primer tramo: breve pausa al fijar la sección antes de iniciar el scroll horizontal.

      timeline.to(
        {},
        {
          duration: () => getIntroDelay(),

          ease: 'none',
        },
      );

      // Segundo tramo: desplazamiento horizontal.

      timeline.to(track, {
        x: () => -getDistance(),

        duration: () => getDistance(),

        ease: 'none',
      });

      // Tercer tramo: breve pausa al final antes de continuar a la siguiente sección.

      timeline.to(
        {},
        {
          duration: () => getExtraScroll(),

          ease: 'none',
        },
      );

      return () => {
        timeline.scrollTrigger?.kill();

        timeline.kill();

        gsap.set(track, {
          clearProps: 'transform',
        });
      };
    });
  }

  /**
   * ==========================================
   * DESTROY
   * ==========================================
   */

  ngOnDestroy(): void {
    this.isDestroyed = true;

    this.mediaQuery?.revert();

    this.context?.revert();
  }
}
