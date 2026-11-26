import React from 'react'
import { Link } from 'react-router-dom'
import { Heart, Sparkles, Shield, Truck, Users, Award, ArrowRight } from 'lucide-react'
import { useSettings } from '../context/SettingsContext'

const About = () => {
  const { settings } = useSettings()

  const values = [
    {
      icon: Heart,
      title: 'Handmade with Care',
      description: 'Every piece is crafted by skilled artisans who pour their passion and expertise into each creation. No two pieces are exactly alike, making your jewellery truly unique.'
    },
    {
      icon: Sparkles,
      title: 'Traditional Craftsmanship',
      description: 'We preserve centuries-old techniques passed down through generations, blending them with contemporary designs to create timeless pieces that honour our heritage.'
    },
    {
      icon: Shield,
      title: 'Quality Assurance',
      description: 'Each piece undergoes careful quality checks before it reaches you. We use only the finest materials to ensure lasting beauty and durability.'
    },
    {
      icon: Truck,
      title: 'Pan-India Shipping',
      description: 'We deliver across India with care. Every package is securely wrapped and shipped to your doorstep, wherever you are.'
    }
  ]

  const features = [
    { icon: Users, text: 'Personalised Designs' },
    { icon: Award, text: 'Traditional Techniques' },
    { icon: Sparkles, text: 'Customisation Available' },
    { icon: Heart, text: 'Made with Love' },
    { icon: Shield, text: 'Quality Materials' },
    { icon: Truck, text: 'Pan-India Delivery' }
  ]

  return (
    <div className="section">
      <div className="container-custom">
        {/* Hero Section */}
        <section className="mb-16">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="font-serif text-4xl md:text-5xl font-medium text-dark mb-6">
              Our Story
            </h1>
            <div className="prose prose-lg text-neutral-dark">
              <p className="mb-4">
                Welcome to <strong className="text-primary">{settings.brandName}</strong>, where traditional craftsmanship meets contemporary elegance.
                Based in {settings.businessLocation}, we specialise in creating handcrafted jewellery and accessories
                that celebrate the rich cultural heritage of India.
              </p>
              <p className="mb-4">
                Our journey began with a passion for preserving traditional Indian jewellery-making techniques.
                What started as a small workshop has grown into a trusted name for silk thread bangles, bridal jewellery,
                traditional hair accessories, and customised pieces.
              </p>
              <p className="mb-4">
                Each piece in our collection tells a story - of the artisans who crafted it, the traditions it represents,
                and the moments it will become part of. We believe that jewellery is not just an accessory;
                it's a reflection of your personality, your heritage, and your special moments.
              </p>
            </div>
          </div>
        </section>

        {/* Our Values */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-medium text-dark mb-4">
              Our Values
            </h2>
            <p className="text-neutral-dark max-w-2xl mx-auto">
              These principles guide everything we create and every decision we make.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <div
                key={index}
                className="bg-white rounded-xl border border-neutral-light p-6 hover:shadow-lg transition-shadow"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                  <value.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-serif text-lg font-medium text-dark mb-2">{value.title}</h3>
                <p className="text-sm text-neutral-dark">{value.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* What We Offer */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-medium text-dark mb-4">
              What We Offer
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="flex items-center gap-4 p-6 bg-white rounded-xl border border-neutral-light"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <span className="font-medium text-dark">{feature.text}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Our Collections */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-medium text-dark mb-4">
              Our Collections
            </h2>
            <p className="text-neutral-dark max-w-2xl mx-auto">
              Explore our range of handcrafted jewellery, each piece made with attention to detail and traditional artistry.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              'Silk Thread Bangles',
              'Bridal Jewellery',
              'Jada Billa',
              'Traditional Hair Accessories',
              'Earrings',
              'Brooch Pins',
              'Jewellery Combos',
              'Return Gifts',
              'Customised Jewellery',
              'Bulk Orders'
            ].map((collection) => (
              <Link
                key={collection}
                to={`/shop`}
                className="bg-white rounded-xl border border-neutral-light p-6 hover:shadow-lg hover:border-primary/50 transition-all text-center"
              >
                <h3 className="font-serif text-lg font-medium text-dark">{collection}</h3>
              </Link>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link to="/shop" className="btn-primary inline-flex items-center gap-2">
              View All Collections
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-primary rounded-2xl p-8 md:p-12 text-center text-accent">
          <h2 className="font-serif text-3xl md:text-4xl font-medium mb-4">
            Ready to Find Your Perfect Piece?
          </h2>
          <p className="text-accent/90 max-w-xl mx-auto mb-8">
            Browse our collections or contact us for custom orders. We're here to help you find something truly special.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/shop" className="btn-secondary w-full sm:w-auto">
              Shop Now
            </Link>
            <Link to="/custom-orders" className="btn-outline border-accent text-accent hover:bg-accent hover:text-primary w-full sm:w-auto">
              Custom Order
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}

export default About