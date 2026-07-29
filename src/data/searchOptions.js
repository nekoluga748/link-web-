/**
 * 搜尋方式與對應項目（先選方式，再選項目）
 * 目標：協助依名稱／運動輸出／用途快速完成連桿機構選型
 */

export const searchMethods = [
  { value: "", label: "搜尋方式", disabled: true },
  { value: "name", label: "名稱" },
  { value: "motion", label: "運動特性" },
  { value: "usage", label: "用途" },
];

/** 依方式對應的第二層選項 */
export const optionsByMethod = {
  name: {
    placeholder: "選擇機構名稱",
    items: [
      { value: "WIB4", label: "WIB4（Watt I B4）" },
      { value: "WIT4", label: "WIT4（Watt I T4）" },
      { value: "WIIB4", label: "WIIB4（Watt II B4）" },
      { value: "WIIT4", label: "WIIT4（Watt II T4）" },
      { value: "B4SIII", label: "B4SIII（Stephenson III B4）" },
      { value: "B5SIII", label: "B5SIII（Stephenson III B5）" },
      { value: "T4SI", label: "T4SI（Stephenson I T4）" },
      { value: "T5SII", label: "T5SII（Stephenson II T5）" },
      { value: "B5SII", label: "B5SII（Stephenson II B5）" },
    ],
  },
  motion: {
    placeholder: "選擇運動輸出類型",
    items: [
      { value: "近似直線／長行程輸出", label: "近似直線／長行程輸出" },
      { value: "位移放大／複合傳動", label: "位移放大／複合傳動" },
      { value: "固定軸擺動輸出", label: "固定軸擺動輸出" },
      { value: "複合特殊軌跡輸出", label: "複合特殊軌跡輸出" },
      { value: "位置姿態導引輸出", label: "位置姿態導引輸出" },
    ],
  },
  usage: {
    placeholder: "選擇應用領域",
    items: [
      { value: "包裝", label: "包裝／推料／折盒" },
      { value: "送料", label: "送料／搬運／推送" },
      { value: "印刷", label: "印刷／紡織" },
      { value: "機械手", label: "機械手／取放／定位" },
      { value: "自動組裝", label: "自動組裝／專用機" },
      { value: "雨刷", label: "雨刷／翻蓋／自動門" },
      { value: "醫療", label: "醫療／精密定位" },
    ],
  },
};
