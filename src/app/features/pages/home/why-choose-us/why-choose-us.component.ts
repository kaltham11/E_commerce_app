import { Component } from '@angular/core';

@Component({
  selector: 'app-why-choose-us',
  imports: [],
  templateUrl: './why-choose-us.component.html',
  styleUrl: './why-choose-us.component.scss',
})
export class WhyChooseUsComponent {
  readonly features = [
    { icon: 'fa-truck', color: 'bg-blue-50 text-blue-600', t: 'Free Shipping', d: 'On orders over 500 EGP' },
    { icon: 'fa-shield-halved', color: 'bg-emerald-50 text-emerald-600', t: 'Secure Payment', d: '100% secure transactions' },
    { icon: 'fa-rotate-left', color: 'bg-orange-50 text-orange-600', t: 'Easy Returns', d: '14-day return policy' },
    { icon: 'fa-headset', color: 'bg-purple-50 text-purple-600', t: '24/7 Support', d: 'Dedicated support team' },
  ];
}
