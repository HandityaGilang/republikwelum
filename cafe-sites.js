export const cafes=new Map()
export function registerCafe(g,style,x,z,name,color){
 const id='cafe-'+style
 g.userData.store=id
 cafes.set(id,{id,name,color,x,z:z+3.48*g.scale.z})
}
