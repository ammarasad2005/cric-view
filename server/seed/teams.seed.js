const mongoose = require('mongoose');
const Team = require('../models/Team');

const teamsData = [
  // Men's Teams
  { name: 'India', shortCode: 'IND', gender: 'men', iccRanking: { test: 1, odi: 1, t20i: 1 }, primaryColor: '#004B87' },
  { name: 'Australia', shortCode: 'AUS', gender: 'men', iccRanking: { test: 2, odi: 2, t20i: 2 }, primaryColor: '#FFCD00' },
  { name: 'England', shortCode: 'ENG', gender: 'men', iccRanking: { test: 3, odi: 5, t20i: 3 }, primaryColor: '#002664' },
  { name: 'South Africa', shortCode: 'RSA', gender: 'men', iccRanking: { test: 4, odi: 3, t20i: 5 }, primaryColor: '#007749' },
  { name: 'New Zealand', shortCode: 'NZ', gender: 'men', iccRanking: { test: 5, odi: 4, t20i: 4 }, primaryColor: '#000000' },
  { name: 'Pakistan', shortCode: 'PAK', gender: 'men', iccRanking: { test: 6, odi: 6, t20i: 6 }, primaryColor: '#009A44' },
  { name: 'Sri Lanka', shortCode: 'SL', gender: 'men', iccRanking: { test: 7, odi: 7, t20i: 8 }, primaryColor: '#001A70' },
  { name: 'West Indies', shortCode: 'WI', gender: 'men', iccRanking: { test: 8, odi: 10, t20i: 7 }, primaryColor: '#7B003A' },
  { name: 'Bangladesh', shortCode: 'BAN', gender: 'men', iccRanking: { test: 9, odi: 8, t20i: 9 }, primaryColor: '#006A4E' },
  { name: 'Afghanistan', shortCode: 'AFG', gender: 'men', iccRanking: { test: 10, odi: 9, t20i: 10 }, primaryColor: '#000000' },
  { name: 'Ireland', shortCode: 'IRE', gender: 'men', iccRanking: { test: 11, odi: 11, t20i: 12 }, primaryColor: '#009B48' },
  { name: 'Zimbabwe', shortCode: 'ZIM', gender: 'men', iccRanking: { test: 12, odi: 12, t20i: 11 }, primaryColor: '#D11241' },
  { name: 'Scotland', shortCode: 'SCO', gender: 'men', iccRanking: { test: 13, odi: 13, t20i: 13 }, primaryColor: '#002B5C' },
  { name: 'Netherlands', shortCode: 'NED', gender: 'men', iccRanking: { test: 14, odi: 14, t20i: 15 }, primaryColor: '#F36C21' },
  { name: 'Nepal', shortCode: 'NEP', gender: 'men', iccRanking: { test: null, odi: 15, t20i: 16 }, primaryColor: '#DC143C' },
  { name: 'Namibia', shortCode: 'NAM', gender: 'men', iccRanking: { test: null, odi: 16, t20i: 14 }, primaryColor: '#003580' },
  { name: 'Oman', shortCode: 'OMA', gender: 'men', iccRanking: { test: null, odi: 17, t20i: 18 }, primaryColor: '#C8102E' },
  { name: 'UAE', shortCode: 'UAE', gender: 'men', iccRanking: { test: null, odi: 18, t20i: 17 }, primaryColor: '#00732F' },
  { name: 'USA', shortCode: 'USA', gender: 'men', iccRanking: { test: null, odi: 19, t20i: 20 }, primaryColor: '#00205B' },
  { name: 'PNG', shortCode: 'PNG', gender: 'men', iccRanking: { test: null, odi: 20, t20i: 19 }, primaryColor: '#D00A2D' },
  
  // Women's Teams
  { name: 'Australia', shortCode: 'AUS', gender: 'women', iccRanking: { test: null, odi: 1, t20i: 1 }, primaryColor: '#FFCD00' },
  { name: 'England', shortCode: 'ENG', gender: 'women', iccRanking: { test: null, odi: 2, t20i: 2 }, primaryColor: '#002664' },
  { name: 'India', shortCode: 'IND', gender: 'women', iccRanking: { test: null, odi: 3, t20i: 3 }, primaryColor: '#004B87' },
  { name: 'South Africa', shortCode: 'RSA', gender: 'women', iccRanking: { test: null, odi: 4, t20i: 5 }, primaryColor: '#007749' },
  { name: 'New Zealand', shortCode: 'NZ', gender: 'women', iccRanking: { test: null, odi: 5, t20i: 4 }, primaryColor: '#000000' },
  { name: 'West Indies', shortCode: 'WI', gender: 'women', iccRanking: { test: null, odi: 6, t20i: 6 }, primaryColor: '#7B003A' },
  { name: 'Sri Lanka', shortCode: 'SL', gender: 'women', iccRanking: { test: null, odi: 7, t20i: 7 }, primaryColor: '#001A70' },
  { name: 'Bangladesh', shortCode: 'BAN', gender: 'women', iccRanking: { test: null, odi: 8, t20i: 9 }, primaryColor: '#006A4E' },
  { name: 'Pakistan', shortCode: 'PAK', gender: 'women', iccRanking: { test: null, odi: 9, t20i: 8 }, primaryColor: '#009A44' },
  { name: 'Ireland', shortCode: 'IRE', gender: 'women', iccRanking: { test: null, odi: 10, t20i: 10 }, primaryColor: '#009B48' },
  { name: 'Zimbabwe', shortCode: 'ZIM', gender: 'women', iccRanking: { test: null, odi: 11, t20i: 11 }, primaryColor: '#D11241' },
  { name: 'Scotland', shortCode: 'SCO', gender: 'women', iccRanking: { test: null, odi: 12, t20i: 13 }, primaryColor: '#002B5C' },
  { name: 'Papua New Guinea', shortCode: 'PNG', gender: 'women', iccRanking: { test: null, odi: 13, t20i: 12 }, primaryColor: '#D00A2D' },
  { name: 'Thailand', shortCode: 'THA', gender: 'women', iccRanking: { test: null, odi: 14, t20i: 14 }, primaryColor: '#F4F5F8' },
  { name: 'Netherlands', shortCode: 'NED', gender: 'women', iccRanking: { test: null, odi: 15, t20i: 15 }, primaryColor: '#F36C21' },
  { name: 'UAE', shortCode: 'UAE', gender: 'women', iccRanking: { test: null, odi: null, t20i: 16 }, primaryColor: '#00732F' },
  { name: 'Uganda', shortCode: 'UGA', gender: 'women', iccRanking: { test: null, odi: null, t20i: 17 }, primaryColor: '#FFD100' },
  { name: 'Nepal', shortCode: 'NEP', gender: 'women', iccRanking: { test: null, odi: null, t20i: 18 }, primaryColor: '#DC143C' },
  { name: 'Hong Kong', shortCode: 'HKG', gender: 'women', iccRanking: { test: null, odi: null, t20i: 19 }, primaryColor: '#DA291C' },
  { name: 'Namibia', shortCode: 'NAM', gender: 'women', iccRanking: { test: null, odi: null, t20i: 20 }, primaryColor: '#003580' }
].map(team => ({
  ...team,
  slug: team.name.toLowerCase().replace(/ /g, '-'),
  flagUrl: `/flags/${team.shortCode}.svg`
}));

const seedTeams = async () => {
  try {
    for (const team of teamsData) {
      await Team.findOneAndUpdate(
        { shortCode: team.shortCode, gender: team.gender },
        team,
        { upsert: true, new: true }
      );
    }
    console.log(`Seeded ${teamsData.length} teams successfully`);
  } catch (error) {
    console.error("Error seeding teams:", error);
  }
};

module.exports = seedTeams;
