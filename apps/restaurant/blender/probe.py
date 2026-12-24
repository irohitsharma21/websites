import bpy, sys
print('BLENDER', bpy.app.version_string)
scene = bpy.context.scene
print('engines', [e.identifier for e in type(scene.render).bl_rna.properties['engine'].enum_items] if hasattr(type(scene.render).bl_rna.properties['engine'],'enum_items') else scene.render.engine)
mat = bpy.data.materials.new('m'); mat.use_nodes = True
b = mat.node_tree.nodes.get('Principled BSDF')
print('principled inputs', [i.name for i in b.inputs])
print('view transforms', [e.identifier for e in type(scene.view_settings).bl_rna.properties['view_transform'].enum_items])
print('looks', [e.identifier for e in type(scene.view_settings).bl_rna.properties['look'].enum_items][:30])
print('has node_tree', hasattr(scene,'node_tree'), 'has compositing_node_group', hasattr(scene,'compositing_node_group'))
me = bpy.data.meshes.new('x'); print('shade_smooth', hasattr(me,'shade_smooth'), 'color_attributes', hasattr(me,'color_attributes'))
w = bpy.data.worlds.new('w'); w.use_nodes = True; print('world nodes', [n.bl_idname for n in w.node_tree.nodes])
print('denoisers', [e.identifier for e in type(scene.cycles).bl_rna.properties['denoiser'].enum_items])
cam = bpy.data.cameras.new('c'); print('dof', hasattr(cam,'dof'))
print('curve bevel', hasattr(bpy.data.curves.new('c','CURVE'),'bevel_depth'))
