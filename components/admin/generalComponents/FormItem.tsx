import { Form } from 'antd';
import { InputField } from '../../../common/enums/inputField.enum';
import { capitalizeFirstLetter } from 'common/helpers/capitalizeFirstLetter.helper';
import { ReactNode } from 'react';

interface Props {
  children: any;
  option: string | undefined;
  valuePropName?: string;
  initialValue?: any;
  tooltip?: ReactNode;
  rules?: any[];
}

const FormItem = ({
  children,
  option,
  valuePropName,
  initialValue,
  tooltip,
  rules,
}: Props) => {
  return (
    <Form.Item
      valuePropName={valuePropName}
      label={InputField[capitalizeFirstLetter(option)]}
      name={option}
      initialValue={initialValue}
      // fieldKey={option}
      tooltip={tooltip}
      rules={rules}
      required
    >
      {children}
    </Form.Item>
  );
};

export default FormItem;
