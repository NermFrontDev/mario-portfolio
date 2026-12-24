import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  selector: 'app-projects-cards',
  imports: [CommonModule, RouterLink],
  templateUrl: './projects-cards.component.html',
  styleUrls: ['./projects-cards.component.scss']
})
export class ProjectsCardsComponent {

}
