Shader "Custom/DiffuseRandomColor"
{
   Properties {
    [PerRendererData] _Color ("Color", Color) = (0, 0, 0, 1)
}
SubShader {
    Tags { "RenderType"="Opaque" }
    LOD 200

CGPROGRAM

#pragma multi_compile_instancing
#pragma surface surf Lambert
#pragma target 3.0


struct Input {
    float2 uv_MainTex;
};

     UNITY_INSTANCING_BUFFER_START(Props)
           UNITY_DEFINE_INSTANCED_PROP(fixed4, _Color)
        UNITY_INSTANCING_BUFFER_END(Props)

void surf (Input IN, inout SurfaceOutput o) {
    fixed4 c = UNITY_ACCESS_INSTANCED_PROP(Props, _Color);
    o.Albedo = c.rgb;
    o.Alpha = c.a;
}
ENDCG
}

Fallback "Legacy Shaders/VertexLit"
}
