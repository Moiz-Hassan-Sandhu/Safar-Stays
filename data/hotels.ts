export interface Room {
  id: string;
  name: string;
  rate: number;
  image: string;
  capacity: number;
  amenities: string[];
}

export interface Hotel {
  id: string;
  name: string;
  city: string;
  region: string;
  style: string;
  description: string;
  image: string;
  rooms: Room[];
}

const stays = [
  {
    name: "Apricot House",
    city: "Hunza",
    region: "Gilgit-Baltistan",
    style: "Mountain lodge",
    rate: 14500,
    description:
      "A small orchard lodge with a reading veranda and morning views of the Karakoram.",
  },
  {
    name: "The Saffron Haveli",
    city: "Lahore",
    region: "Punjab",
    style: "Courtyard hotel",
    rate: 16800,
    description:
      "Deep verandas face a tiled courtyard where breakfast is served under a neem tree.",
  },
  {
    name: "Indus River House",
    city: "Sukkur",
    region: "Sindh",
    style: "Riverside inn",
    rate: 10800,
    description:
      "Watch fishing boats from the shaded river terrace before a quiet evening indoors.",
  },
  {
    name: "Shigar Garden Inn",
    city: "Skardu",
    region: "Gilgit-Baltistan",
    style: "Garden inn",
    rate: 13700,
    description:
      "Stone paths wind between apple trees and a little breakfast room overlooking the valley.",
  },
  {
    name: "Margalla House",
    city: "Islamabad",
    region: "Capital Territory",
    style: "City retreat",
    rate: 12200,
    description:
      "A leafy city hideaway with a small library and easy access to the foothills.",
  },
  {
    name: "The Juniper Loft",
    city: "Hunza",
    region: "Gilgit-Baltistan",
    style: "Valley guesthouse",
    rate: 11900,
    description:
      "Timber-lined rooms open onto a terrace above terraced fields.",
  },
  {
    name: "Gulberg Townhouse",
    city: "Lahore",
    region: "Punjab",
    style: "City townhouse",
    rate: 14900,
    description:
      "A tucked-away townhouse with tall windows and a breakfast garden.",
  },
  {
    name: "Date Palm Court",
    city: "Sukkur",
    region: "Sindh",
    style: "Courtyard inn",
    rate: 9800,
    description:
      "Palm shadows cross the brick courtyard of this intimate Sindh retreat.",
  },
  {
    name: "Saltoro Lodge",
    city: "Skardu",
    region: "Gilgit-Baltistan",
    style: "Mountain lodge",
    rate: 17200,
    description:
      "A quiet base for valley walks with wool throws and a communal fireside lounge.",
  },
  {
    name: "The Diplomat Garden",
    city: "Islamabad",
    region: "Capital Territory",
    style: "Garden hotel",
    rate: 15400,
    description:
      "Wide balconies overlook a walled garden near the heart of the city.",
  },
  {
    name: "Altit Terrace",
    city: "Hunza",
    region: "Gilgit-Baltistan",
    style: "Terrace inn",
    rate: 13200,
    description: "A hillside address with long valley views and a tea terrace.",
  },
  {
    name: "The Copper Courtyard",
    city: "Lahore",
    region: "Punjab",
    style: "Heritage stay",
    rate: 18400,
    description:
      "Handworked copper lamps light a courtyard framed by brick arches.",
  },
  {
    name: "Rohri Guest House",
    city: "Sukkur",
    region: "Sindh",
    style: "River retreat",
    rate: 8900,
    description:
      "Simple airy rooms and a rooftop sitting area above the Indus plain.",
  },
  {
    name: "Satpara Stone House",
    city: "Skardu",
    region: "Gilgit-Baltistan",
    style: "Stone lodge",
    rate: 15800,
    description:
      "Thick stone walls frame a slower stay with mountain views at breakfast.",
  },
  {
    name: "Blue Jacaranda",
    city: "Islamabad",
    region: "Capital Territory",
    style: "City guesthouse",
    rate: 11500,
    description:
      "A bright guesthouse with a sheltered patio and tree-lined surroundings.",
  },
];

export const hotels: Hotel[] = stays.map(
  ({ name, city, region, style, rate, description }) => {
    const id = name.toLowerCase().replaceAll(" ", "-");
    return {
      id,
      name,
      city,
      region,
      style,
      description,
      image: `/photos/${id}.webp`,
      rooms: [
        {
          id: id + "-double",
          name: "Classic Double",
          image: `/photos/${city.toLowerCase()}-double.webp`,
          rate,
          capacity: 2,
          amenities: [
            "Queen bed",
            "Walk-in shower",
            "Breakfast included",
            "Wi-Fi",
          ],
        },
        {
          id: id + "-suite",
          name: "Terrace Suite",
          image: `/photos/${city.toLowerCase()}-suite.webp`,
          rate: rate + 5400,
          capacity: 3,
          amenities: [
            "King bed and daybed",
            "Private terrace",
            "Breakfast included",
            "Wi-Fi",
          ],
        },
      ],
    };
  },
);

