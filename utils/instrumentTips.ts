import type { InstrumentId } from './samples'

export type TipSection = {
  title: string
  items: string[]
}

export type InstrumentTips = {
  id: InstrumentId
  summary: string
  sections: TipSection[]
}

export const INSTRUMENT_TIPS: Record<InstrumentId, InstrumentTips> = {
  piano: {
    id: 'piano',
    summary: '多样本真实钢琴音色，适合练音阶、弹旋律或随手记下灵感。',
    sections: [
      {
        title: '上手',
        items: [
          '曲目都是一听就认的经典（上海滩、月亮代表我的心、沧海一声笑等），点一下听主旋律。',
          '鼠标点白键/黑键即可发声；靠近键根更响，靠近键尖更轻。播放中可点「停止」。',
        ],
      },
      {
        title: '技巧',
        items: [
          '点「延音踏板」可锁定延音；再点一次关闭。空格键是按住才延音。',
          '先慢速单手，再双手；力度变化比弹快更重要。',
          '想留住灵感：展开工作室条 → 录音 → 停录自动下载。',
        ],
      },
      {
        title: '快捷键',
        items: [
          '电脑键 A–; 对应一排白键（随八度移动）。',
          '空格：按住延音 · Z / X：降 / 升八度。',
        ],
      },
      {
        title: '练习建议',
        items: [
          '开节拍器 60–80 BPM，弹准比弹快优先。',
          '每天练 5 分钟 C 大调音阶（上行再下行）。',
        ],
      },
    ],
  },
  drums: {
    id: 'drums',
    summary: 'Kick、Snare、踩镲与通鼓齐全，可切原声 / Techno / LinnDrum。',
    sections: [
      {
        title: '上手',
        items: [
          '先敲 Space（底鼓）+ D（军鼓），感受基本拍点。',
          '下方鼓机选 Rock 预设，点「播放循环」跟着打。',
        ],
      },
      {
        title: '技巧',
        items: [
          '鼓面中心更响、边缘更轻；Shift+键可加重。',
          '闭踩镲（F）控节奏，开踩镲（V）用在过门或强调。',
          '吊镲 G、叮叮镲 H 适合句尾点缀，别每拍都砸。',
        ],
      },
      {
        title: '快捷键',
        items: [
          'Space 底鼓 · D 军鼓 · F 闭踩 · V 开踩。',
          'R/T/Y 通鼓 · G 吊镲 · H 叮叮镲。',
        ],
      },
      {
        title: '练习建议',
        items: [
          '节拍器 80–100 BPM：Kick 打在 1、3，Snare 打在 2、4。',
          '用鼓机自己编 4 小节循环，再手打一遍对照。',
        ],
      },
    ],
  },
  guitar: {
    id: 'guitar',
    summary: '六弦标准调弦 EADGBe，品格拨弦、上下扫弦与常用和弦一键试听。',
    sections: [
      {
        title: '上手',
        items: [
          '点 Em 听一声，再选示范进行（如月亮代表我的心、上海滩风）。',
          '点和弦名会点亮指法；在指板上点品格单独拨弦。',
        ],
      },
      {
        title: '技巧',
        items: [
          'Capo 0–7：升调后听感更亮，指法形状不变。',
          '上下扫弦切换：下行更有力，上行更柔。',
          '换和弦时先保证每个音都响，再加快速度。',
        ],
      },
      {
        title: '练习建议',
        items: [
          '先 Em→Am→C→G，再练 C–G–Am–F、Am–F–C–G。',
          '开节拍器 70–90 BPM，扫弦对齐拍点。',
        ],
      },
    ],
  },
  bass: {
    id: 'bass',
    summary: '四弦标准调弦；含根音–五度与 Walking 等练习短句。',
    sections: [
      {
        title: '上手',
        items: [
          '先点「Root–5th」短句，感受低音如何托住和弦。',
          '再试爵士行走 / 流行律动，跟着节奏走。',
        ],
      },
      {
        title: '技巧',
        items: [
          '低音优先稳：根音落在强拍，五度或八度作填充。',
          'Walking：逐级经过音，下一拍落到和弦根音。',
          '少而准比花哨更重要——贝斯是「地基」。',
        ],
      },
      {
        title: '练习建议',
        items: [
          '节拍器 80–110 BPM，只打根音对拍。',
          '熟悉后再加五度，最后练 Walking。',
        ],
      },
    ],
  },
  violin: {
    id: 'violin',
    summary: '弓弦采样；可选调式音阶，空弦高亮，按住如运弓。',
    sections: [
      {
        title: '上手',
        items: [
          '先点「梁祝」或「天空之城」听示范旋律。',
          '按住发声像运弓，松开即收——别点一下就松。',
        ],
      },
      {
        title: '技巧',
        items: [
          '长音练匀速：力度稳定，再试渐强渐弱。',
          'Shift 加重音，适合句首或需要强调的音。',
          '换弦时尽量连贯，听音准再提速。',
        ],
      },
      {
        title: '快捷键',
        items: ['电脑键盘可弹当前调式音阶音位（见指板上的键位提示）。'],
      },
      {
        title: '练习建议',
        items: [
          '听完示范后，跟弹同一段旋律。',
          '熟悉后再切 D 大调 / A 小调对比听感。',
        ],
      },
    ],
  },
}

export function getInstrumentTips(id: InstrumentId): InstrumentTips {
  return INSTRUMENT_TIPS[id]
}
