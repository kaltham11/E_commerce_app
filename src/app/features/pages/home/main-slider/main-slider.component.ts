import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-main-slider',
  imports: [RouterLink],
  templateUrl: './main-slider.component.html',
  styleUrl: './main-slider.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MainSliderComponent {
  readonly slides = [
    {
      title: 'Fresh Products Delivered to your Door',
      desc: 'Get 20% off your first order',
      image: '/assest/photo-1.jfif',
    },
    {
      title: 'Premium Quality Guaranteed',
      desc: 'Fresh from farm to your table',
      image: '/assest/photo-2.jfif',
    },
    {
      title: 'Fast & Free Delivery',
      desc: 'Same day delivery available',
      image: '/assest/photo-3.jfif',
    },
  ];
}
