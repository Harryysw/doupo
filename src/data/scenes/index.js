import { getXiaoPlazaScene } from './xiaoPlaza.js';
import { getXiaoHallScene } from './xiaoHall.js';
import { getXiaoMountainScene } from './xiaoMountain.js';
import { getXiaoCaveScene } from './xiaoCave.js';
import { getWutanStreetScene } from './wutanStreet.js';
import { getWutanAuctionScene } from './wutanAuction.js';
import { getXiaoArenaScene } from './xiaoArena.js';
import { getJialieDungeonScene } from './jialieDungeon.js';
import { getCanaanExamScene } from './canaanExam.js';

/**
 * 全场景注册中心 (动态状态生成器映射表)
 * 每个场景根据当前 StoryManager 的剧情阶段，动态生成具备持久化状态的 NPC 与场景物件
 */
export const SceneRegistry = {
  xiao_plaza: getXiaoPlazaScene,
  xiao_hall: getXiaoHallScene,
  xiao_mountain: getXiaoMountainScene,
  xiao_cave: getXiaoCaveScene,
  wutan_street: getWutanStreetScene,
  wutan_auction: getWutanAuctionScene,
  xiao_arena: getXiaoArenaScene,
  jialie_dungeon: getJialieDungeonScene,
  canaan_exam: getCanaanExamScene
};
