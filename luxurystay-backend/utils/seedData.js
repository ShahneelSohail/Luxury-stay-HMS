const User = require('../models/User');
const Room = require('../models/Room');
const Guest = require('../models/Guest');
const Reservation = require('../models/Reservation');

const USERS = [
  { name: 'Margaux Devereaux', email: 'm.devereaux@luxurystay.co', password: 'Admin@1234!',     role: 'admin' },
  { name: 'Henri Cassel',      email: 'h.cassel@luxurystay.co',    password: 'Manager@1234!',   role: 'manager' },
  { name: 'Yuki Tanaka',       email: 'y.tanaka@luxurystay.co',    password: 'Reception@1234!', role: 'receptionist' },
  { name: 'Rosa Mendoza',      email: 'r.mendoza@luxurystay.co',   password: 'House@1234!',     role: 'housekeeping' },
  { name: 'Tomás Reyes',       email: 't.reyes@luxurystay.co',     password: 'Service@1234!',   role: 'service' },
];

const ROOMS = [
  { roomNumber: '101', type: 'deluxe_twin',   floor: 1, maxGuests: 2, status: 'available',   rates: { low: 150, standard: 180, high: 220, peak: 280 }, amenities: ['wifi','tv','minibar'] },
  { roomNumber: '102', type: 'deluxe_twin',   floor: 1, maxGuests: 2, status: 'occupied',    rates: { low: 150, standard: 180, high: 220, peak: 280 }, amenities: ['wifi','tv'] },
  { roomNumber: '103', type: 'deluxe_twin',   floor: 1, maxGuests: 2, status: 'cleaning',    rates: { low: 150, standard: 180, high: 220, peak: 280 }, amenities: ['wifi','tv'] },
  { roomNumber: '201', type: 'deluxe_king',   floor: 2, maxGuests: 2, status: 'available',   rates: { low: 220, standard: 280, high: 340, peak: 420 }, amenities: ['wifi','tv','minibar','bathtub'] },
  { roomNumber: '202', type: 'deluxe_king',   floor: 2, maxGuests: 2, status: 'occupied',    rates: { low: 220, standard: 280, high: 340, peak: 420 }, amenities: ['wifi','tv','minibar','bathtub'] },
  { roomNumber: '203', type: 'deluxe_king',   floor: 2, maxGuests: 2, status: 'maintenance', rates: { low: 220, standard: 280, high: 340, peak: 420 }, amenities: ['wifi','tv','minibar'] },
  { roomNumber: '301', type: 'junior_suite',  floor: 3, maxGuests: 3, status: 'available',   rates: { low: 380, standard: 480, high: 580, peak: 720 }, amenities: ['wifi','tv','minibar','bathtub','balcony'] },
  { roomNumber: '302', type: 'junior_suite',  floor: 3, maxGuests: 3, status: 'occupied',    rates: { low: 380, standard: 480, high: 580, peak: 720 }, amenities: ['wifi','tv','minibar','bathtub','balcony'] },
  { roomNumber: '401', type: 'premier_suite', floor: 4, maxGuests: 3, status: 'available',   rates: { low: 620, standard: 780, high: 940, peak: 1150 }, amenities: ['wifi','tv','minibar','bathtub','balcony','jacuzzi'] },
  { roomNumber: '501', type: 'penthouse',     floor: 5, maxGuests: 4, status: 'available',   rates: { low: 900, standard: 1100, high: 1400, peak: 1800 }, amenities: ['wifi','tv','minibar','bathtub','balcony','jacuzzi'] },
];

const GUESTS = [
  { firstName: 'Amelia', lastName: 'Laurent', email: 'amelia.laurent@example.com', phone: '+33 6 12 34 56 01', nationality: 'French' },
  { firstName: 'Kenji',  lastName: 'Sato',    email: 'kenji.sato@example.com',     phone: '+81 90 1234 5602', nationality: 'Japanese' },
  { firstName: 'Sofia',  lastName: 'Ricci',   email: 'sofia.ricci@example.com',    phone: '+39 320 123 4503', nationality: 'Italian' },
  { firstName: 'Daniel', lastName: 'Okafor',  email: 'daniel.okafor@example.com',  phone: '+44 7700 900104',  nationality: 'British' },
  { firstName: 'Lena',   lastName: 'Fischer', email: 'lena.fischer@example.com',   phone: '+49 151 2345 6705', nationality: 'German' },
];

// Days are relative to today, so the dashboard never looks stale
const STAYS = [
  { room: '102', status: 'checked-in', from: -2, to: 2 },
  { room: '202', status: 'checked-in', from: -1, to: 3 },
  { room: '302', status: 'checked-in', from: -3, to: 0 },
  { room: '101', status: 'confirmed',  from: 0,  to: 3, eta: '14:00' },
  { room: '201', status: 'confirmed',  from: 0,  to: 2, eta: '16:30' },
];

const dayFromToday = (offset) => {
  const date = new Date();
  date.setUTCHours(12, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date;
};

async function seedUsers() {
  for (const u of USERS) {
    const doc = (await User.findOne({ email: u.email })) || new User(u);
    doc.set({ password: u.password, isActive: true });
    await doc.save();
    console.log(`Seeded user: ${u.email}`);
  }
}

async function seedRooms() {
  for (const r of ROOMS) {
    if (await Room.exists({ roomNumber: r.roomNumber })) continue;
    await Room.create(r);
    console.log(`Created room: ${r.roomNumber} (${r.type})`);
  }
}

async function seedBase() {
  await seedUsers();
  await seedRooms();
}

// Overwrites room statuses and demo bookings: only for public demo deployments
async function resetDemo() {
  await seedBase();

  for (const r of ROOMS) {
    await Room.updateOne({ roomNumber: r.roomNumber }, { status: r.status, isActive: true });
  }

  const admin = await User.findOne({ role: 'admin', email: USERS[0].email });
  const guests = await Promise.all(
    GUESTS.map((g) => Guest.findOneAndUpdate({ email: g.email }, g, { upsert: true, new: true }))
  );
  await Reservation.deleteMany({ guest: { $in: guests.map((g) => g._id) } });

  for (const [i, stay] of STAYS.entries()) {
    const room = await Room.findOne({ roomNumber: stay.room });
    const checkInDate = dayFromToday(stay.from);
    await Reservation.create({
      bookingId: `LS-DEMO-${i + 1}`,
      guest: guests[i]._id,
      bookingContact: GUESTS[i],
      room: room._id,
      checkInDate,
      checkOutDate: dayFromToday(stay.to),
      checkInTime: stay.status === 'checked-in' ? checkInDate : null,
      adults: 2,
      status: stay.status,
      eta: stay.eta,
      totalAmount: room.rates.standard * (stay.to - stay.from),
      createdBy: admin._id,
    });
  }
  console.log('Demo data reset.');
}

module.exports = { seedBase, resetDemo };
