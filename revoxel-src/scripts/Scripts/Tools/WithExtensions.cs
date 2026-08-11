using UnityEngine;

public static class WithExtensions
{
    public static Color WithR(this Color color, float r)
    {
        return new Color(r, color.g, color.b, color.a);
    }
    
    public static Color WithG(this Color color, float g)
    {
        return new Color(color.r, g, color.b, color.a);
    }
    
    public static Color WithB(this Color color, float b)
    {
        return new Color(color.r, color.g, b, color.a);
    }
    
    public static Color WithA(this Color color, float a)
    {
        return new Color(color.r, color.g, color.b, a);
    }
    
    public static Vector2 WithX(this Vector2 vector2, float x)
    {
        return new Vector2(x, vector2.y);
    }
    
    public static Vector2 WithY(this Vector2 vector2, float y)
    {
        return new Vector2(vector2.x, y);
    }
    
    public static Vector3 WithX(this Vector3 vector3, float x)
    {
        return new Vector3(x, vector3.y, vector3.z);
    }
    
    public static Vector3 WithY(this Vector3 vector3, float y)
    {
        return new Vector3(vector3.x, y, vector3.z);
    }
    
    public static Vector3 WithZ(this Vector3 vector3, float z)
    {
        return new Vector3(vector3.x, vector3.y, z);
    }
}
