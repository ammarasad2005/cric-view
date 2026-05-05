'use strict';
require('dotenv').config();
const bcrypt = require('bcrypt');
const { sequelize, User, Channel, Genre, Drama, Schedule } = require('../src/models');

const channels = [
  { name: 'HUM TV',              accent_color: '#e8267a', website_url: 'https://www.humtv.com.pk' },
  { name: 'ARY Digital',         accent_color: '#f5a623', website_url: 'https://www.arytv.tv' },
  { name: 'GEO Entertainment',   accent_color: '#1da1f2', website_url: 'https://www.geo.tv' },
  { name: 'A-Plus Entertainment',accent_color: '#a855f7', website_url: 'https://www.aplusentertainment.tv' },
  { name: 'Express Entertainment',accent_color: '#22c55e', website_url: 'https://www.express.com.pk' },
];

const genres = [
  'Romance','Drama','Thriller','Family','Comedy',
  'Social Issues','Historical','Action',
];

const dramasData = [
  { title:'Tere Bin', title_urdu:'تیرے بن', description:'A powerful love story set against the backdrop of family traditions and modern values. Murtasim and Meerab\'s journey from adversaries to lovers.', channel:1, rating:4.8, status:'airing', schedules:[{day:'monday',time:'20:00'},{day:'wednesday',time:'20:00'}], genres:['Romance','Drama'] },
  { title:'Teri Meri Kahani', title_urdu:'تیری میری کہانی', description:'A heartwarming tale of two people from different worlds finding love amidst societal pressures.', channel:0, rating:4.5, status:'airing', schedules:[{day:'monday',time:'19:00'},{day:'tuesday',time:'19:00'},{day:'wednesday',time:'19:00'},{day:'thursday',time:'19:00'},{day:'friday',time:'19:00'}], genres:['Romance','Family'] },
  { title:'Meray Hi Rehna', title_urdu:'میرے ہی رہنا', description:'An intense drama exploring the complexities of arranged marriages and modern relationships.', channel:0, rating:4.2, status:'airing', schedules:[{day:'saturday',time:'21:00'},{day:'sunday',time:'21:00'}], genres:['Romance','Drama'] },
  { title:'Fitoor', title_urdu:'فتور', description:'A captivating story of obsession, love, and redemption where passion blurs the line between sanity and madness.', channel:1, rating:4.6, status:'airing', schedules:[{day:'tuesday',time:'20:00'},{day:'thursday',time:'20:00'}], genres:['Romance','Thriller'] },
  { title:'Kuch Ankahi', title_urdu:'کچھ انکہی', description:'A lighthearted romantic comedy about a social media influencer and a traditional man finding common ground.', channel:0, rating:4.7, status:'completed', schedules:[], genres:['Romance','Comedy'] },
  { title:'Meray Sitaray', title_urdu:'میرے ستارے', description:'An emotional family drama about a mother\'s sacrifices for her children in the face of adversity.', channel:2, rating:4.1, status:'airing', schedules:[{day:'monday',time:'20:30'},{day:'wednesday',time:'20:30'},{day:'friday',time:'20:30'}], genres:['Family','Drama'] },
  { title:'Jaan Nisar', title_urdu:'جاں نثار', description:'A passionate love story set during the partition era, with breathtaking visuals and powerful performances.', channel:0, rating:4.9, status:'airing', schedules:[{day:'saturday',time:'20:00'},{day:'sunday',time:'20:00'}], genres:['Historical','Romance'] },
  { title:'Kabhi Main Kabhi Tum', title_urdu:'کبھی میں کبھی تم', description:'A fun and refreshing romantic comedy about two very different personalities forced into an arranged marriage.', channel:1, rating:4.8, status:'completed', schedules:[], genres:['Romance','Comedy'] },
  { title:'Dil e Veeran', title_urdu:'دلِ ویران', description:'A gripping thriller about betrayal, revenge, and the pursuit of justice in a corrupt society.', channel:2, rating:4.3, status:'airing', schedules:[{day:'tuesday',time:'21:00'},{day:'thursday',time:'21:00'}], genres:['Thriller','Drama'] },
  { title:'Mohabbat Satrangi', title_urdu:'محبت سترنگی', description:'A colorful portrayal of a joint family navigating the ups and downs of love, jealousy, and friendship.', channel:0, rating:3.9, status:'airing', schedules:[{day:'monday',time:'21:30'},{day:'wednesday',time:'21:30'},{day:'friday',time:'21:30'}], genres:['Family','Romance'] },
  { title:'Hasrat', title_urdu:'حسرت', description:'A moving story about a woman\'s desire for independence and self-expression in a traditional family setup.', channel:3, rating:4.0, status:'airing', schedules:[{day:'wednesday',time:'19:30'},{day:'thursday',time:'19:30'}], genres:['Social Issues','Drama'] },
  { title:'Raaz e Ulfat', title_urdu:'رازِ الفت', description:'A secret love story that unfolds through letters, dreams, and chance encounters in old Lahore.', channel:1, rating:4.4, status:'upcoming', schedules:[], genres:['Romance','Historical'] },
  { title:'Safar e Dil', title_urdu:'سفرِ دل', description:'An inspiring journey of a young woman who travels across Pakistan to find herself and falls in love along the way.', channel:4, rating:4.2, status:'airing', schedules:[{day:'saturday',time:'20:30'},{day:'sunday',time:'20:30'}], genres:['Romance','Drama'] },
  { title:'Pyaar Ke Sadqay', title_urdu:'پیار کے صدقے', description:'A quirky and endearing love story between two socially awkward individuals navigating life and love.', channel:0, rating:4.8, status:'completed', schedules:[], genres:['Comedy','Romance'] },
  { title:'Ghungroo', title_urdu:'گھنگرو', description:'A riveting story exploring the sacrifices of classical dancers and the cultural pressures they face.', channel:2, rating:4.1, status:'airing', schedules:[{day:'friday',time:'21:00'}], genres:['Social Issues','Drama'] },
  { title:'Mann Aangan', title_urdu:'من آنگن', description:'A warm family saga spanning three generations, exploring how love and traditions shape destinies.', channel:0, rating:4.3, status:'airing', schedules:[{day:'monday',time:'20:00'},{day:'tuesday',time:'20:00'},{day:'wednesday',time:'20:00'},{day:'thursday',time:'20:00'}], genres:['Family','Drama'] },
  { title:'Aakhir Kab Tak', title_urdu:'آخر کب تک', description:'A hard-hitting social drama about domestic violence and a woman\'s courageous fight for justice.', channel:1, rating:4.7, status:'completed', schedules:[], genres:['Social Issues','Thriller'] },
  { title:'Muqabil', title_urdu:'مقابل', description:'A tense psychological thriller about two ambitious women competing for the same position and man.', channel:3, rating:4.0, status:'airing', schedules:[{day:'tuesday',time:'20:00'},{day:'saturday',time:'20:00'}], genres:['Thriller','Drama'] },
  { title:'Dil Awaiz', title_urdu:'دل آواز', description:'A soulful musical romance about two gifted musicians whose paths cross and hearts intertwine.', channel:4, rating:4.5, status:'upcoming', schedules:[], genres:['Romance','Drama'] },
  { title:'Angan Terha', title_urdu:'آنگن ٹیڑھا', description:'A classic family comedy that has been entertaining Pakistani audiences for decades with timeless humor.', channel:2, rating:4.6, status:'airing', schedules:[{day:'sunday',time:'20:00'}], genres:['Comedy','Family'] },
];

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ force: true }); // Drops & recreates

    console.log('🌱  Seeding channels...');
    const createdChannels = await Channel.bulkCreate(channels, { returning: true });

    console.log('🌱  Seeding genres...');
    const createdGenres = await Genre.bulkCreate(genres.map(g => ({ name: g })), { returning: true });

    console.log('🌱  Seeding admin user...');
    const adminHash = await bcrypt.hash('Admin@123', 12);
    await User.create({ name: 'Admin', email: 'admin@dramaghar.pk', password_hash: adminHash, role: 'admin' });

    console.log('🌱  Seeding demo user...');
    const userHash = await bcrypt.hash('User@123', 12);
    await User.create({ name: 'Fatima Khan', email: 'fatima@example.com', password_hash: userHash, role: 'user' });

    console.log('🌱  Seeding dramas + schedules...');
    const genreMap = {};
    createdGenres.forEach(g => { genreMap[g.name] = g; });

    for (const d of dramasData) {
      const poster_url = `https://picsum.photos/seed/${d.title.replace(/\s/g,'')}/400/533`;
      const drama = await Drama.create({
        title: d.title,
        title_urdu: d.title_urdu,
        description: d.description,
        poster_url,
        channel_id: createdChannels[d.channel].id,
        rating: d.rating,
        status: d.status,
        start_date: '2024-01-01',
      });

      // Genres
      const genreInstances = d.genres.map(g => genreMap[g]).filter(Boolean);
      if (genreInstances.length) await drama.addGenres(genreInstances);

      // Schedules
      for (const s of d.schedules) {
        await Schedule.create({ drama_id: drama.id, day_of_week: s.day, air_time: s.time });
      }
    }

    console.log('\n✅  Seeding complete!');
    console.log('   Admin → admin@dramaghar.pk / Admin@123');
    console.log('   User  → fatima@example.com / User@123\n');
    process.exit(0);
  } catch (err) {
    console.error('❌  Seeding failed:', err);
    process.exit(1);
  }
}

seed();
