 Shader "Example/Rim" {
    Properties {
      _MainTex ("Texture", 2D) = "white" {}
      _RimColor ("Rim Color", Color) = (1,1,1,1.0)
      _RimPower ("Rim Power", Range(0.1,8.0)) = 8
    }
    SubShader {
      Tags { "RenderType" = "Opaque" }
      CGPROGRAM
      #pragma surface surf Lambert
      struct Input {
          float2 uv_MainTex;
          float3 viewDir;
      };
      sampler2D _MainTex;
      float4 _RimColor;
      float _RimPower;
      void surf (Input IN, inout SurfaceOutput o) {
          o.Albedo = tex2D (_MainTex, IN.uv_MainTex).rgb;
          half rim = 1.0 - saturate(dot (IN.viewDir*1.6f, o.Normal));
          o.Emission = _RimColor.rgb * pow (rim, _RimPower+0.2f);
      }
      ENDCG
    } 
    Fallback "Diffuse"
  }