import { Component } from 'react';
import { Button, Result } from 'antd';

export default class AppErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="app-error-screen">
        <Result
          status="error"
          title="界面运行中断"
          subTitle={this.state.error.message || '发生未预期的渲染错误'}
          extra={<Button type="primary" onClick={() => window.location.reload()}>重新加载</Button>}
        />
      </div>
    );
  }
}
