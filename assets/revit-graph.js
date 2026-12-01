/* Generates a manual-run Dynamo for Revit workspace. Geometry is supplied
   through a string input, separate from the fixed Python node source. */
window.bimRevitGraph=function(format,base,tris,colors){
  const parts=new Map();
  for(const tri of tris){
    if(!parts.has(tri.name))parts.set(tri.name,{name:tri.name,vertices:[],faces:[],indices:new Map()});
    const part=parts.get(tri.name),face=tri.v.map(point=>{
      if(!part.indices.has(point)){
        part.indices.set(point,part.vertices.length);
        part.vertices.push(point);
      }
      return part.indices.get(point);
    });
    part.faces.push([...face,tri.mat]);
  }
  const payload={format,name:base,colors,parts:[...parts.values()].map(({indices,...part})=>part)};
  const python=String.raw`import clr
import json
import os
clr.AddReference('RevitAPI')
clr.AddReference('RevitServices')
clr.AddReference('System.Windows.Forms')
from Autodesk.Revit import DB
from RevitServices.Persistence import DocumentManager
from System import Byte
from System.Collections.Generic import List
from System.Windows.Forms import SaveFileDialog, OpenFileDialog, DialogResult

def pick_target(data):
    dialog = SaveFileDialog()
    ext = data['format'].lower()
    try:
        dialog.Title = 'Save ' + data['format'] + ' from BIM Specialist'
        dialog.Filter = data['format'] + ' (*.' + ext + ')|*.' + ext
        dialog.DefaultExt = ext
        dialog.FileName = data['name'] + '.' + ext
        dialog.OverwritePrompt = True
        return dialog.FileName if dialog.ShowDialog() == DialogResult.OK else None
    finally:
        dialog.Dispose()

def family_template(app):
    root = app.FamilyTemplatePath
    for folder in [root, os.path.join(root, 'English'), os.path.join(root,'English-Imperial')]:
        for name in ['Metric Generic Model.rft', 'Generic Model.rft']:
            path = os.path.join(folder, name)
            if os.path.isfile(path):
                return path
    dialog = OpenFileDialog()
    try:
        dialog.Title = 'Choose a Generic Model family template'
        dialog.Filter = 'Revit family template (*.rft)|*.rft'
        if os.path.isdir(root):
            dialog.InitialDirectory = root
        return dialog.FileName if dialog.ShowDialog() == DialogResult.OK else None
    finally:
        dialog.Dispose()

def write_model(app, data, target, template):
    doc = app.NewFamilyDocument(template) if template else app.NewProjectDocument(DB.UnitSystem.Metric)
    try:
        tx = DB.Transaction(doc, 'Create configured library model')
        tx.Start()
        try:
            slots = {}
            for key, hexcolor in data['colors'].items():
                mid = DB.Material.Create(doc, 'BIM Library ' + key)
                mat = doc.GetElement(mid)
                rgb = [Byte(int(hexcolor[i:i+2],16)) for i in [1,3,5]]
                mat.Color = DB.Color(*rgb)
                if key == 'glass':
                    mat.Transparency = 84
                slots[key] = mid
            mm = DB.UnitUtils.ConvertToInternalUnits(1.0,DB.UnitTypeId.Millimeters)
            category = DB.ElementId(DB.BuiltInCategory.OST_GenericModel)
            for part in data['parts']:
                points = [DB.XYZ(x*mm,y*mm,z*mm) for x,y,z in part['vertices']]
                builder = DB.TessellatedShapeBuilder()
                builder.Target = DB.TessellatedShapeBuilderTarget.Mesh
                builder.Fallback = DB.TessellatedShapeBuilderFallback.Salvage
                builder.OpenConnectedFaceSet(False)
                for a,b,c,slot in part['faces']:
                    loop = List[DB.XYZ]()
                    for idx in (a,b,c):
                        loop.Add(points[idx])
                    face = DB.TessellatedFace(loop,slots.get(slot,DB.ElementId.InvalidElementId))
                    if builder.DoesFaceHaveEnoughLoopsAndVertices(face):
                        builder.AddFace(face)
                    else:
                        raise ValueError('Invalid triangle in ' + part['name'])
                builder.CloseConnectedFaceSet()
                builder.Build()
                shape = List[DB.GeometryObject]()
                for geometry in builder.GetBuildResult().GetGeometricalObjects():
                    shape.Add(geometry)
                if shape.Count == 0:
                    raise ValueError('Empty geometry for ' + part['name'])
                element = DB.DirectShape.CreateElement(doc,category)
                element.SetShape(shape)
                element.Name = part['name']
            if tx.Commit() != DB.TransactionStatus.Committed:
                raise RuntimeError('Revit could not commit the geometry.')
        except:
            if tx.GetStatus() == DB.TransactionStatus.Started:
                tx.RollBack()
            raise
        options = DB.SaveAsOptions()
        options.OverwriteExistingFile = True
        doc.SaveAs(target,options)
        return target
    finally:
        doc.Close(False)

def run():
    data = json.loads(IN[0])
    app = DocumentManager.Instance.CurrentUIApplication.Application
    path = pick_target(data)
    if not path:
        return 'Cancelled'
    template = family_template(app) if data['format'] == 'RFA' else None
    if data['format'] == 'RFA' and not template:
        return 'Cancelled'
    return write_model(app,data,path,template)

OUT = run()`;
  const id=()=>crypto.randomUUID().replaceAll('-','');
  const port=name=>({Id:id(),Name:name,Description:name,UsingDefaultValue:false,Level:2,UseLevels:false,KeepListStructure:false});
  const input={ConcreteType:'CoreNodeModels.Input.StringInput, CoreNodeModels',Id:id(),NodeType:'StringInputNode',
    Inputs:[],Outputs:[port('')],Replication:'Disabled',Description:'Selected geometry in millimetres',InputValue:JSON.stringify(payload)};
  const script={ConcreteType:'PythonNodeModels.PythonNode, PythonNodeModels',Id:id(),NodeType:'PythonScriptNode',Engine:'CPython3',EngineName:'CPython3',
    Inputs:[port('IN[0]')],Outputs:[port('OUT')],VariableInputPorts:true,Replication:'Disabled',Code:python,Description:'Create and save a new Revit document.'};
  const view=(node,name,x)=>({Id:node.Id,Name:name,IsSetAsInput:false,IsSetAsOutput:false,Excluded:false,ShowGeometry:false,X:x,Y:0});
  const graph={Uuid:crypto.randomUUID(),IsCustomNode:false,Name:base+' to '+format,Description:'Run in Dynamo for Revit. Choose where to save the new document.',
    ElementResolver:{ResolutionMap:{}},Inputs:[],Outputs:[],Nodes:[input,script],Connectors:[{Start:input.Outputs[0].Id,End:script.Inputs[0].Id,Id:id(),IsHidden:'False'}],
    Dependencies:[],NodeLibraryDependencies:[],Bindings:[],View:{Dynamo:{ScaleFactor:1,HasRunWithoutCrash:false,Version:'3.0.0.0',RunType:'Manual',RunPeriod:'1000'},
      NodeViews:[view(input,'Selected family geometry',0),view(script,'Save '+format,430)],Annotations:[],X:32,Y:60,Zoom:.85}};
  return new Blob([JSON.stringify(graph)],{type:'application/json'});
};
