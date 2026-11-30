// @ts-check
import {useMemo} from 'react';

/** @param {import('sanity').ArrayOfObjectsInputProps} props */
export default function ContentBlocksInput(props) {
  // Only filter the rendered insertion choices. The registered array schema,
  // stored values and each existing item's own editor schema stay intact.
  const schemaType = useMemo(() => ({
    ...props.schemaType,
    of: props.schemaType.of.filter((type) => type.name !== 'imageBlock'),
  }), [props.schemaType]);

  // Item menus use the parent array for Insert before/after choices too.
  const members = useMemo(() => props.members.map((member) => member.kind === 'item'
    ? {...member, parentSchemaType: schemaType}
    : member), [props.members, schemaType]);

  return props.renderDefault({...props, schemaType, members});
}
