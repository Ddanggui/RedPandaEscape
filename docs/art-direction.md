# 美术规范

场景使用暖黄主路、草绿植被、蓝绿色水面和朱红园门。小熊猫的橙红毛色、深色四肢、奶白眉毛和环纹尾巴是角色的识别重点。远景使用上海地标剪影与摩天轮，雾化处理减小远景干扰。

角色面向自身局部正 Z，脚底位于局部 Y 零点。头、四肢、尾巴分段保留独立节点。刚体材质使用低反射和较高粗糙度。静态建筑和植被使用顶点色合批。文字使用 Canvas 纹理，UI 图标使用内联 SVG。场景模型单位和碰撞体必须一致。

## 城市场景参考

外滩的钟面、立柱、铜色穹顶和金色楼层灯带参考了[海关大楼和汇丰银行夜景照片](https://commons.wikimedia.org/wiki/File:The_Hong_Kong_and_Shanghai_Bank,_built_in_1923_and_The_Customs_House_built_in_1927.jpg)。南京东路的楼顶亭、红色店招和栏杆阳台参考了[永安百货街景照片](https://commons.wikimedia.org/wiki/File:Yongan_Dept_Store_and_Shanghai_Fashion_Store.JPG)。东方明珠粉色灯带、楼群轮廓和水面色彩参考了[浦东夜景](https://travelpal.ai/destinations/asia/china/shanghai/shanghai-tower)。所有场景模型和材质均为程序生成，不含来源照片。

街区布局和步行街铺地参考[上海市文旅推广网的黄浦介绍](https://www.meet-in-shanghai.net/cn/guide/explore-the-depths-of-huangpu-to-explore-modernity-179918/)。根据[上海野生动物园地址](https://www.swap-shendi.com/)调整动物园在全城图中的位置，依据[上海海洋水族馆介绍](https://sh-aquarium.com/About/index.aspx)将大小两座金字塔形屋顶放在明珠塔附近。地标间距、建筑比例和道路形状为游戏调整过。

## 街景的景深与乐园动线

小熊猫馆的草丛、树枝和围墙分别对应近、中、远三层。街区沿用这一层次。贴地的花丛和黄铜嵌线提示步道边缘，树冠与灯柱框住路口，远处保留能够辨认方向的塔冠。参考[人民广场的历史街景](https://www.thepaper.cn/newsDetail_forward_21700278)和[陆家嘴江畔的黄昏照片](https://china-compass.github.io/China-briefing/cities/shanghai.html)，人民公园背后用低矮展馆、阶梯式砖楼和高层尖顶形成落差，浦东以高耸的冷色玻璃幕墙衬托暖色窗灯。

乐园参考[迪士尼小镇街景](https://www.shanghaidisneyresort.com/zh-cn/information/disneytown)与[星愿公园湖畔](https://attractionsmagazine.com/shanghai-wishing-star-park-world-of-disney-blue-sky-boulevard-reopen/)的花境、树荫与滨水步道。迪滋尼采用原创钟楼和环线布局。主街两侧用条纹雨篷、花箱和旗串引向钟楼。摩天轮的环形轮廓和帆船的弧面风帆分别标识两翼。热气球在钟楼两侧浮动，让出烟花的中心视野。

## 道具和界面

新道具先做轮廓识别，再做颜色变化和局部细节。不同用途优先用形状和动作区分。界面以小屏 390 × 844、桌面 1440 × 900 为回归检查尺寸。

## 静安寺与南京西路

山门以[南京西路沿街照片](https://www.sonnagaya.com/entry/shanghai-photo-2)为正立面参照，并依据[上海市文旅推广网的建筑介绍](https://www.meet-in-shanghai.net/cn/jingan-district/jingan-temple-382508/)安排石基、柚木格扇、斗拱与铜瓦的色阶。山门向前突出，两侧重檐楼阁退后。额匾从右向左读。中央拱门常开，供玩家进出。背后的七层塔采用西北角布局，塔顶采用一大四小的金色尖顶。

街路相对方位参考[静安寺街区地图](https://www.openstreetmap.org/#map=17/31.22450/121.44630)（© [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)）。游戏将南京西路拉直为东西向，调整街区宽度和街角位置，压缩了公园、久光和常德路之间的距离。店铺、摊位和活动为美术设计。模型与招牌在本地生成，无需联网加载底图或照片。

## 豫园、九曲桥与老城厢

参考[街区地图（© OpenStreetMap 贡献者）](https://www.openstreetmap.org/#map=18/31.22724/121.48705)、[豫园商城实景](https://www.fosun.com/content/details46_3618.html)、[园内照片](https://en.wikipedia.org/wiki/Yu_Garden#Gallery)和[上海文旅局园林介绍](https://cmp.whlyj.sh.gov.cn/CMP/tpr_view.ac?id=6e09eecec9824e50876b53e10d33a085)。只保留相对方位和辨识度高的地标，尺度、巷道与入口为游玩压缩。所有构件用 Three.js 生成，未将地图瓦片或实拍贴进游戏。

从南岸向北望，左侧九曲桥通往园门，右侧湖心亭由石柱架在水上。攒尖顶、灰瓦翼角、栗色格窗和浅色栏板形成轮廓。白墙以起伏的瓦脊、龙首和漏窗区分商城与内园。北侧三穗堂、东侧月洞门和玉玲珑附近藏有鱼灯。夜间点亮屋檐、宫灯和窗格。

送小笼取材自[上海市政府新闻办刊载的南翔与湖心亭往事](https://www.shio.gov.cn/TrueCMS/shxwbgs/ywts/content/08d33123-102a-43f6-9deb-09e4effdfec9.html)。投壶、鱼灯寻踪和巡游是自由探索活动。
