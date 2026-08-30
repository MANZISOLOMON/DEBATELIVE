// Client-side utility handling OpenAI Realtime STT
class OpenAIRealtimeSTT {
  private ws: WebSocket | null = null;
  private mediaStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;

  async start(token: string, onTranscriptDelta: (text: string) => void) {
    // 1. Connect to OpenAI Realtime API via WebSocket
    this.ws = new WebSocket('wss://api.openai.com/v1/realtime?model=gpt-4o-mini-transcribe', [
      'realtime',
      'openai-insecure-api-key.' + token,
      'openai-beta.realtime-v1'
    ]);

    this.ws.onopen = () => {
      // Configure session for raw transcription
      const configEvent = {
        type: 'session.update',
        session: {
          type: 'transcription',
          audio: {
            input: {
              format: { type: 'audio/pcm', rate: 24000 },
              transcription: { model: 'gpt-4o-mini-transcribe' }
            }
          }
        }
      };
      this.ws?.send(JSON.stringify(configEvent));
      this.startMicrophoneCapture();
    };

    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      // Capture live transcription deltas and feed UI / Transcript Database
      if (data.type === 'conversation.item.input_audio_transcription.delta') {
        onTranscriptDelta(data.delta);
      }
    };
  }

  private async startMicrophoneCapture() {
    this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    this.audioContext = new AudioContext({ sampleRate: 24000 });
    const source = this.audioContext.createMediaStreamSource(this.mediaStream);
    
    // Process audio into PCM16 chunks
    this.processor = this.audioContext.createScriptProcessor(4096, 1, 1);
    this.processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const pcm16 = new Int16Array(inputData.length);
      for (let i = 0; i < inputData.length; i++) {
        pcm16[i] = inputData[i] * 0x7fff;
      }
      const base64Audio = btoa(String.fromCharCode(...new Uint8Array(pcm16.buffer)));
      
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({
          type: 'input_audio_buffer.append',
          audio: base64Audio
        }));
      }
    };

    source.connect(this.processor);
    this.processor.connect(this.audioContext.destination);
  }

  stop() {
    this.mediaStream?.getTracks().forEach(track => track.stop());
    this.processor?.disconnect();
    this.audioContext?.close();
    this.ws?.close();
  }
}