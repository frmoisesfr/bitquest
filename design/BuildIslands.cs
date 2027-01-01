// Editor-only authoring pass, Unity 6 + CoplayDev MCP for Unity.
using UnityEngine;
using UnityEditor.SceneManagement;
using MCPForUnity.Editor.Tools.GameObjects;
using Newtonsoft.Json.Linq;
using System.IO;
using System.Linq;
public static class BuildIslands {
    static readonly string[] paths = {
      "E","EE","EES","SSEE","ESEN","EESSS","SEESS","EEESSWW","SSSEEEN","ESSEES",
      "EEE","EEEE","SSS","EEEESSSS","EESSWW","ESESES","EEESSSWWW","SSSEEENNN","EESSEESS","EEEESSSSWWWW",
      "EE","EESS","SSEEE","EEEESS","EESSSSWW","SSSSEEENNN","EEEESSSSWW","SSEESSEENN","EEEESSSSWWWWNN","EEEESSSSWWWWNNEE"
    };
    public static void Generate(){
      var levels=new JArray();
      for(int i=0;i<paths.Length;i++){
        var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
        int n=i<5?3:i<10?4:5,x=0,z=0;
        var road=new System.Collections.Generic.List<int>{0};
        foreach(char step in paths[i]){
          x+=(step=='E'?1:step=='W'?-1:0);
          z+=(step=='S'?1:step=='N'?-1:0);
          if(x<0||x>=n||z<0||z>=n||road.Contains(x+z*n))throw new System.Exception("Route "+i);
          road.Add(x+n*z);
        }
        foreach(int j in Enumerable.Range(0,n*n)){
          var at=road.IndexOf(j);
          var kind=j==road.Last()?"Goal":j==0?"Start":at<0?"Wall":
              i>=20&&at%3==1&&paths[i][at-1]==paths[i][at]?"Wall":
              (i>=5&&i<10&&at==2)||(i>=14&&i<20&&at%2==0)||(i>=24&&at%3==0)?"Gem":"Tile";
          string name=kind+"_"+j;
          ManageGameObject.HandleCommand(new JObject {["action"]="create",["name"]=name,["primitiveType"]=kind=="Gem"?"Sphere":"Cube",["position"]=new JArray(j%n,0,j/n)});
          var go=GameObject.Find(name);
          if(!go)throw new System.Exception(name);
          go.transform.localScale=kind=="Gem"?Vector3.one*.36f:new Vector3(.95f,kind=="Wall"?.85f:.2f,.95f);
        }
        int[] Cells(string name)=>scene.GetRootGameObjects().Where(o=>o.name.StartsWith(name+"_")).Select(o=>Mathf.RoundToInt(o.transform.position.x+n*o.transform.position.z)).OrderBy(v=>v).ToArray();
        levels.Add(new JObject{["size"]=n,["target"]=Cells("Goal").Single(),["walls"]=new JArray(Cells("Wall")),["chips"]=new JArray(Cells("Gem"))});
        EditorSceneManager.SaveScene(scene,"Assets/Island"+(i+1)+".unity");
      }
      File.WriteAllText("islands.json",levels.ToString());
      Debug.Log("BitQuest MCP authored "+levels.Count+" islands");
    }
}
