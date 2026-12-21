import { SceneXiaoPlaza } from './xiaoPlaza.js';
import { SceneXiaoHall } from './xiaoHall.js';
import { SceneXiaoMountain } from './xiaoMountain.js';
import { SceneXiaoCave } from './xiaoCave.js';
import { SceneWutanStreet } from './wutanStreet.js';
import { SceneWutanAuction } from './wutanAuction.js';
import { SceneXiaoArena } from './xiaoArena.js';
import { SceneJialieDungeon } from './jialieDungeon.js';

/**
 * 全场景注册中心 (按需加载映射表)
 */
export const SceneRegistry = {
  xiao_plaza: SceneXiaoPlaza,
  xiao_hall: SceneXiaoHall,
  xiao_mountain: SceneXiaoMountain,
  xiao_cave: SceneXiaoCave,
  wutan_street: SceneWutanStreet,
  wutan_auction: SceneWutanAuction,
  xiao_arena: SceneXiaoArena,
  jialie_dungeon: SceneJialieDungeon
};
