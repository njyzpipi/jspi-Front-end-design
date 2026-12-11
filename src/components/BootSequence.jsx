// 首屏开机序列：线框地球、扫描环和档案状态依次点亮。
// 遮罩始终 pointer-events:none，地图加载完成前也不会挡住真实交互。
export default function BootSequence({ ready, failed }) {
  return (
    <div className={'orbit-boot' + (ready || failed ? ' ready' : '')} aria-hidden="true">
      <div className="boot-noise" />
      <div className="boot-scanner" />
      <div className="boot-stage">
        <div className="boot-globe">
          <i className="boot-ring ring-a" />
          <i className="boot-ring ring-b" />
          <i className="boot-ring ring-c" />
          <i className="boot-axis" />
          <i className="boot-node node-a" />
          <i className="boot-node node-b" />
          <i className="boot-node node-c" />
        </div>
        <div className="boot-copy">
          <span className="boot-eyebrow">ORBIT // COMMAND DECK</span>
          <h1>RECONSTRUCTING ARCHIVE</h1>
          <p>历史边界 · 战线 · 部队轨迹 · 战略设施</p>
          <div className="boot-progress"><i /></div>
          <div className="boot-steps">
            <span>CSHAPES 1937—1945</span>
            <span>{failed ? 'LINK DEGRADED' : ready ? 'LINK ESTABLISHED' : 'DECRYPTING FRAME'}</span>
          </div>
        </div>
      </div>
      <div className="boot-corners"><i /><i /><i /><i /></div>
    </div>
  );
}
