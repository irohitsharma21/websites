// One colour and one drawing per department, shared by the day-line and the department tiles.
export const DEPT_LOOK: Record<string, { color: string; icon: string }> = {
  general: { color: '#FF8E72', icon: 'fever' },
  child: { color: '#FFC93C', icon: 'child' },
  women: { color: '#FF9FB8', icon: 'women' },
  ortho: { color: '#4FCFC0', icon: 'knee' },
  skin: { color: '#FFB48A', icon: 'skin' },
  dental: { color: '#8FD3FF', icon: 'tooth' },
  physio: { color: '#9BE08A', icon: 'physio' },
}
