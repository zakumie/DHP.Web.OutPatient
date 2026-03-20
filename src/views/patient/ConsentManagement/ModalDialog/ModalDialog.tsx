// GenericModal.tsx
import React, { FormEvent } from 'react'
import { CModal, CModalBody, CModalFooter, CForm } from '@coreui/react-pro';
import { ModalHeader } from 'components/modals/ModalHeader';

// Define the context to pass props to subcomponents
const ModalDialogContext = React.createContext<{ onClose: () => void } | undefined>(undefined)

export type ModalDialogProps = {
  show: boolean
  onClose: () => void
  title?: string;// | React.ReactNode
  size?: 'sm' | 'lg' | 'xl'
  alignment?: 'top' | 'center'// | 'bottom'
  backdrop?: boolean | 'static'
  children: React.ReactNode
  modalClassName?: string
  bodyClassName?: string;
  onSubmit?: (event: FormEvent<HTMLFormElement> | any) => Promise<void>;
  noValidate?: boolean;
  validated?: boolean;
}

const Content: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>
const FooterContent: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>

const ModalDialogRoot: React.FC<ModalDialogProps> & {
    Content: typeof Content
    FooterContent: typeof FooterContent
} = ({
  show,
  onClose,
  title,
  size = 'lg',
  alignment = 'center',
  backdrop = 'static',
  children,
  modalClassName = '',
  bodyClassName = 'form-body',
  onSubmit,
  noValidate = false,
  validated = false
}) => {
  // Extract content and footer from children
  const content = React.Children.toArray(children).find(
    (child: any) => child.type === Content
  )
  const footer = React.Children.toArray(children).find(
    (child: any) => child.type === FooterContent
  )

  return (
    <ModalDialogContext.Provider value={{ onClose }}>
      <CModal
        visible={show}
        size={size}
        alignment={alignment}
        backdrop={backdrop}
        onClose={onClose}
        className={modalClassName}
      >
        {title && (
            <ModalHeader title={title} />
        )}
        <CForm 
            className="row g-3 needs-validation mx-0" 
            onSubmit={onSubmit}
            noValidate={noValidate}
            validated={validated}
            >
            <CModalBody className={bodyClassName}>{content}</CModalBody>
            {footer && <CModalFooter>{footer}</CModalFooter>}
        </CForm>
      </CModal>
    </ModalDialogContext.Provider>
  )
}

// Define the named subcomponents
ModalDialogRoot.Content = Content;
ModalDialogRoot.FooterContent = FooterContent;

export const ModalDialog = ModalDialogRoot
