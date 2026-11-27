import { User } from '../models/User.js';
import { Service } from '../models/Service.js';
import { ENV } from '../config/env.js';

export const seedInitialData = async () => {
  try {
    // 1. Seed Admin Account if not exists
    const existingAdmin = await User.findOne({ email: ENV.ADMIN_EMAIL.toLowerCase() });
    if (!existingAdmin) {
      await User.create({
        name: ENV.ADMIN_NAME,
        email: ENV.ADMIN_EMAIL.toLowerCase(),
        password: ENV.ADMIN_PASSWORD,
        role: 'admin',
        image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
        phone: '+1 (555) 234-5678',
        isBlocked: false
      });
      console.log(`[Seed] Admin account created: ${ENV.ADMIN_EMAIL}`);
    }

    // 2. Seed Sample Customer if not exists
    const sampleCustomerEmail = 'customer@salonbook.com';
    const existingCustomer = await User.findOne({ email: sampleCustomerEmail });
    if (!existingCustomer) {
      await User.create({
        name: 'Sarah Jenkins',
        email: sampleCustomerEmail,
        password: 'Customer@123',
        role: 'customer',
        image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
        phone: '+1 (555) 987-6543',
        isBlocked: false
      });
      console.log(`[Seed] Demo customer account created: ${sampleCustomerEmail}`);
    }

    // 3. Seed Initial Services if empty
    const serviceCount = await Service.countDocuments();
    if (serviceCount === 0) {
      const initialServices = [
        {
          serviceName: 'Signature Precision Haircut & Styling',
          category: 'Haircut & Styling',
          description: 'Includes personalized consultation, revitalizing shampoo massage, precision tailored haircut, and expert blowout styling.',
          price: 65,
          duration: 60,
          image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
          status: 'active'
        },
        {
          serviceName: 'Sun-Kissed Balayage & Gloss Finish',
          category: 'Hair Coloring',
          description: 'Hand-painted highlights providing a seamless, natural dimension accompanied by custom tonal gloss and bond repair.',
          price: 185,
          duration: 150,
          image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
          status: 'active'
        },
        {
          serviceName: 'Intensive Keratin Smoothing Infusion',
          category: 'Hair Treatment',
          description: 'Transform frizzy, unmanageable hair into silky smooth tresses. Eliminates up to 90% of frizz for up to 4 months.',
          price: 210,
          duration: 120,
          image: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80',
          status: 'active'
        },
        {
          serviceName: 'Hydra-Glow Deep Cleansing Facial',
          category: 'Facial & Skincare',
          description: 'Multi-step clinical facial that purifies pores, extracts impurities, and deeply infuses antioxidant serums and hyaluronic acid.',
          price: 120,
          duration: 75,
          image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
          status: 'active'
        },
        {
          serviceName: 'Luxury Gel Manicure & Hand Therapy',
          category: 'Manicure & Pedicure',
          description: 'Nail shaping, cuticle perfection, gentle exfoliating organic sugar scrub, soothing hand massage, and long-lasting gel lacquer.',
          price: 55,
          duration: 50,
          image: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=800&q=80',
          status: 'active'
        },
        {
          serviceName: 'Aromatherapy Relaxing Full Body Massage',
          category: 'Spa & Massage',
          description: 'Gentle Swedish massage strokes combined with customized therapeutic essential oils to relieve stress and improve circulation.',
          price: 95,
          duration: 60,
          image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80',
          status: 'active'
        },
        {
          serviceName: 'Red Carpet Glamour Event Makeup',
          category: 'Makeup',
          description: 'Full face camera-ready makeup with contouring, HD airbrush foundation, dramatic or soft eye styling, and premium mink lashes.',
          price: 110,
          duration: 75,
          image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80',
          status: 'active'
        },
        {
          serviceName: 'Botanical Scalp Detox & Hair Spa',
          category: 'Hair Treatment',
          description: 'Exfoliates congested hair follicles, boosts blood flow with herbal steam therapy, and deeply nourishes the scalp barrier.',
          price: 80,
          duration: 60,
          image: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=800&q=80',
          status: 'active'
        }
      ];

      await Service.insertMany(initialServices);
      console.log(`[Seed] Seeded ${initialServices.length} default salon services.`);
    }
  } catch (error) {
    console.error('[Seed Error]:', error.message);
  }
};
