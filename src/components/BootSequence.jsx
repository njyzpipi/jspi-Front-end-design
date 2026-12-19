// 首屏载入画面：用旧地图、黄铜细框和衬线标题还原大战略游戏的档案感。
// 遮罩始终 pointer-events:none，地图加载完成前也不会挡住真实交互。
export default function BootSequence({ ready, failed }) {
  return (
    <div className={'orbit-boot' + (ready || failed ? ' ready' : '')} aria-hidden="true">
      <div className="boot-map" />
      <div className="boot-shade" />
      <div className="boot-stage">
        <div className="boot-emblem">
          <i className="boot-emblem-ring" />
          <i className="boot-emblem-star star-a" />
          <i className="boot-emblem-star star-b" />
          <span>1937<br /><em>1945</em></span>
        </div>
        <div className="boot-copy">
          <span className="boot-eyebrow">TACTICAL HISTORICAL ATLAS</span>
          <h1>ORBIT</h1>
          <p className="boot-subtitle">历 史 图 谱 · 第 二 次 世 界 大 战</p>
          <div className="boot-rule"><i /></div>
          <p className="boot-status">{failed ? '档案链路中断 · 请重试' : ready ? '档案就绪' : '正在展开历史截面…'}</p>
          <div className="boot-progress"><i /></div>
          <div className="boot-steps">
            <span>CSHAPES 1937—1945</span>
            <span>{failed ? 'LINK DEGRADED' : ready ? 'ARCHIVE READY' : 'DECRYPTING FRAME'}</span>
          </div>
        </div>
      </div>
      <p className="boot-quote">“地图上的每一条线，都是某一年某个人的选择。”</p>
      <div className="boot-corners"><i /><i /><i /><i /></div>
    </div>
  );
}
