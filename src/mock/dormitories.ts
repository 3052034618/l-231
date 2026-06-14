import type { Dormitory, Bed } from '@/types';

const generateBeds = (roomId: string, floor: number, roomNum: number): Bed[] => {
  const beds: Bed[] = [];
  const occupiedBeds = Math.floor(Math.random() * 5);
  
  for (let i = 1; i <= 4; i++) {
    const bedId = `${roomId}-${i}`;
    const isOccupied = i <= occupiedBeds;
    beds.push({
      id: bedId,
      bedNumber: `${roomNum}${i}`,
      isOccupied,
      studentId: isOccupied ? `STU${202400000 + Math.floor(Math.random() * 1000)}` : undefined,
      studentName: isOccupied ? ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十'][Math.floor(Math.random() * 8)] : undefined,
      checkInDate: isOccupied ? `2024-09-0${1 + Math.floor(Math.random() * 5)}T08:00:00Z` : undefined,
      isLocked: false,
    });
  }
  return beds;
};

interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  beds: Bed[];
}

interface Floor {
  id: string;
  floorNumber: number;
  rooms: Room[];
}

interface BuildingDormitory {
  id: string;
  buildingNumber: string;
  buildingName: string;
  totalFloors: number;
  totalRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  gender: 'male' | 'female';
  manager?: string;
  floors: Floor[];
  createdAt: string;
  updatedAt: string;
}

const generateRooms = (buildingId: string, floor: number): Room[] => {
  const rooms: Room[] = [];
  for (let i = 1; i <= 10; i++) {
    const roomNum = floor * 100 + i;
    const roomId = `${buildingId}-${roomNum}`;
    rooms.push({
      id: roomId,
      roomNumber: `${roomNum}`,
      floor,
      beds: generateBeds(roomId, floor, roomNum),
    });
  }
  return rooms;
};

const generateFloors = (buildingId: string): Floor[] => {
  const floors: Floor[] = [];
  for (let i = 1; i <= 6; i++) {
    floors.push({
      id: `${buildingId}-F${i}`,
      floorNumber: i,
      rooms: generateRooms(buildingId, i),
    });
  }
  return floors;
};

const buildingNames = ['梅园', '兰园', '竹园', '菊园', '松园', '桃园'];
const buildingGenders: ('male' | 'female')[] = ['male', 'female', 'male', 'female', 'male', 'female'];
const managers = ['张建国', '李秀兰', '王大叔', '刘阿姨', '陈大爷', '杨阿姨'];

const buildingDormitories: BuildingDormitory[] = buildingNames.map((name, index) => {
  const buildingId = `BLD${String(index + 1).padStart(2, '0')}`;
  const floors = generateFloors(buildingId);
  const totalBeds = 6 * 10 * 4;
  let occupiedBeds = 0;
  floors.forEach(floor => {
    floor.rooms.forEach(room => {
      room.beds.forEach(bed => {
        if (bed.isOccupied) occupiedBeds++;
      });
    });
  });

  return {
    id: buildingId,
    buildingNumber: `${index + 1}号楼`,
    buildingName: name,
    totalFloors: 6,
    totalRooms: 60,
    totalBeds,
    occupiedBeds,
    gender: buildingGenders[index],
    manager: managers[index],
    floors,
    createdAt: `2020-0${index + 1}-15T08:00:00Z`,
    updatedAt: `2024-09-10T14:30:00Z`,
  };
});

const convertToDormitory = (building: BuildingDormitory): Dormitory[] => {
  const result: Dormitory[] = [];
  building.floors.forEach(floor => {
    floor.rooms.forEach(room => {
      result.push({
        id: room.id,
        buildingName: building.buildingName,
        floor: floor.floorNumber,
        roomNumber: room.roomNumber,
        bedCount: room.beds.length,
        occupiedBeds: room.beds.filter(b => b.isOccupied).length,
        beds: room.beds,
        utilities: {
          electricity: 50 + Math.floor(Math.random() * 100),
          water: 5 + Math.floor(Math.random() * 10),
        },
      });
    });
  });
  return result;
};

export const dormitories: Dormitory[] = buildingDormitories.flatMap(convertToDormitory);

export const buildings = buildingDormitories;

export default dormitories;
