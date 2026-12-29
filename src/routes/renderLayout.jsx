import { Route } from "react-router-dom";

export const renderLayout = (layout, content) => {
  return (
    <Route element={layout}>
      { content?.map((items, i) => {
        const ComponentElement = items.element; 
        return(
        <Route key={i} path={items.path} element={
            <ComponentElement />
        } />
        )
      }
      ) }
    </Route>
  )
}