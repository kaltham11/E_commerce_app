import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MainSliderComponent } from './main-slider/main-slider.component';
import { WhyChooseUsComponent } from './why-choose-us/why-choose-us.component';
import { CategoriesCardComponent } from './categories-card/categories-card.component';
import { FeaturesProductsComponent } from './features-products/features-products.component';
import { ReviewComponent } from './review/review-website.component';

@Component({
  selector: 'app-home',
  imports: [
    RouterLink,

    MainSliderComponent,
    WhyChooseUsComponent,
    CategoriesCardComponent,
    FeaturesProductsComponent,
    ReviewComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {}
